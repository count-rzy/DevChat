"""Synthetic transport frames exercise admission only, never MLS cryptography."""
import base64
import secrets
import time
import uuid
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Barrier
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import make_password
from django.core.cache import cache
from django.core.management import call_command, CommandError
from django.db import DatabaseError, IntegrityError, connections, transaction
from django.test import Client, TransactionTestCase, override_settings

from messaging.models import Conversation, Message
from .guards import lock_membership
from .models import Authority, Claim, Device, Entry, Group, KeyPackage
from .protocol import token_hash


def uid():
    return str(uuid.uuid4())


def b64(data):
    return base64.b64encode(data).decode("ascii")


def frame(group, base, kind):
    return b64(b"\x00\x01\x00\x02\x24" + group.encode() + base.to_bytes(8, "big")
               + bytes([kind]) + secrets.token_bytes(32))


def bundle(group, base=0):
    return dict(op=uid(), base=base, payload={
        "commit": frame(group, base, 3), "info": b64(b"\x00\x01\x00\x04synthetic"),
        "welcome": None if base else b64(b"synthetic"), "encryptedMessage": None,
    })


def message(group, base=1):
    return dict(op=uid(), base=base, payload={"ciphertext": frame(group, base, 1)})


def publication():
    return dict(op=uid(), package=b64(secrets.token_bytes(64)), expires=int(time.time()) + 600)


def worker(fn):
    try:
        return fn()
    finally:
        connections.close_all()


def race(*calls):
    barrier = Barrier(len(calls), timeout=10)

    def run(fn):
        barrier.wait()
        return fn()

    with ThreadPoolExecutor(max_workers=len(calls)) as pool:
        futures = [pool.submit(worker, lambda f=fn: run(f)) for fn in calls]
        return [future.result(timeout=15) for future in futures]


class DeliveryTests(TransactionTestCase):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.password = secrets.token_urlsafe()
        cls.encoded = make_password(cls.password)

    def setUp(self):
        cache.clear()
        directory = TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.path = Path(directory.name) / "generation"
        self.path.write_text("1")
        settings = override_settings(E2EE_AUTHORITY_FILE=str(self.path))
        settings.enable()
        self.addCleanup(settings.disable)
        call_command("delivery_authority", "initialize", expected=1)
        self.users, self.tokens, self.clients, self.devices = [], [], [], []
        for name in ("hp", "second", "third", "fourth"):
            user = get_user_model().objects.create(username=name, password=self.encoded)
            token = secrets.token_hex(32)
            device = Device.objects.create(owner=user, generation=1, authority=1,
                                           token_hash=token_hash(token), enrollment=uid())
            client = Client()
            client.force_login(user)
            self.users.append(user)
            self.tokens.append(token)
            self.clients.append(client)
            self.devices.append(device)
        self.ab, self.ac, self.cd, self.bc = [self.pair(*p) for p in [(0, 1), (0, 2), (2, 3), (1, 2)]]

    def pair(self, first, second):
        return Conversation.objects.create(member_one=self.users[first], member_two=self.users[second]).pk

    def request(self, who, action, cid=None, group=None, *, client=None, header=None, **fields):
        path = "device" if cid is None else f"conversations/{cid}"
        if action != "context":
            fields.setdefault("authority", 1)
        if group:
            fields["group"] = group
        return (client or self.clients[who]).post(
            f"/api/e2ee/v1/{path}/{action}/", fields, content_type="application/json",
            HTTP_X_DEVCHAT_DEVICE=self.tokens[who] if header is None else header,
        )

    def ok(self, *args, **kwargs):
        response = self.request(*args, **kwargs)
        self.assertEqual(response.status_code, 200, response.content[:200])
        self.assertEqual(response.json()["authority"], kwargs.get("authority", 1))
        return response.json()

    def init(self, who=0, other=1, cid=None, caller=None):
        return self.ok(who if caller is None else caller, "initialize", cid or self.ab,
                       initiator=str(self.devices[who].identity), peer=str(self.devices[other].identity))["group"]

    def claimed(self):
        group = self.init()
        self.ok(1, "publish", **publication())
        self.ok(0, "claim", self.ab, group, op=uid())
        return group

    def prepare(self, group, base, who=0):
        prepared = self.ok(who, "prepare", self.ab, group, **bundle(group, base))
        return {"op": prepared["op"], "digest": prepared["digest"]}

    def live(self):
        group = self.claimed()
        self.ok(0, "activate", self.ab, group, **self.prepare(group, 0))
        return group

    def replacement(self):
        return dict(password=self.password, op=uid(), replace=True, previous=1, token=secrets.token_hex(32))

    def test_session_csrf_token_and_hp(self):
        client = Client(enforce_csrf_checks=True)
        self.assertEqual(self.request(0, "context", client=Client()).status_code, 401)
        client.force_login(self.users[0])
        self.assertEqual(self.request(0, "context", client=client).status_code, 403)
        login = Client().post("/api/accounts/login/", {"username": "hp", "password": self.password},
                              content_type="application/json")
        self.assertEqual(login.status_code, 200)
        self.assertEqual(self.ok(0, "context")["active"]["account"], self.users[0].pk)
        self.assertEqual(self.request(0, "pool", header=self.tokens[1]).status_code, 403)
        self.assertEqual(self.request(0, "directory", self.ab, header="").status_code, 403)
        self.assertIn("no-store", self.request(0, "context")["Cache-Control"])
        self.assertEqual(self.request(0, "revoke", password="wrong", generation=1).status_code, 403)
        self.assertEqual(self.users[0].username, "hp")

    def test_membership_checked_on_every_operation(self):
        g = self.live()
        for action, fields in [
            ("directory", {}), ("initialize", {"initiator": uid(), "peer": uid()}),
            ("claim", {"op": uid()}), ("message", message(g)), ("prepare", bundle(g, 1)),
            ("activate", {"op": uid(), "digest": "a"*64}), ("abort", {"base": 1, "op": uid(), "digest": None}),
            ("events", {"after": 0}), ("ack", {"through": 1}),
            ("reservation", {"op": uid()}), ("message-status", {"op": uid()}),
        ]:
            with self.subTest(action=action):
                group = None if action in ("directory", "initialize") else g
                self.assertEqual(self.request(2, action, self.ab, group, **fields).status_code, 404)
        self.assertEqual(self.request(0, "events", self.ac, g, after=0).status_code, 410)
        Conversation.objects.filter(pk=self.ab).update(member_two=self.users[3])
        self.assertEqual(self.request(1, "events", self.ab, g, after=0).status_code, 404)
        self.assertEqual(self.request(3, "events", self.ab, g, after=0).status_code, 410)
        self.assertEqual(self.request(0, "message", self.ab, g, **message(g)).status_code, 410)

    def test_concurrent_initialization_and_claim(self):
        g, same = race(lambda: self.init(), lambda: self.init(caller=1))
        self.assertEqual(g, same)
        self.assertEqual(Group.objects.count(), 1)
        self.assertEqual(self.request(1, "claim", self.ab, g, op=uid()).status_code, 403)
        self.assertEqual(self.request(0, "prepare", self.ab, g, **bundle(g)).status_code, 409)
        op = uid()
        self.assertEqual(self.request(0, "claim", self.ab, g, op=op).status_code, 409)
        self.ok(1, "publish", **publication())
        self.ok(1, "publish", **publication())
        calls = [lambda: self.ok(0, "claim", self.ab, g, op=op)] * 2
        first, second = race(*calls)
        self.assertEqual(first, second)
        self.assertEqual(self.ok(1, "pool")["available"], 1)
        self.assertEqual(self.request(0, "claim", self.ab, g, op=uid()).status_code, 409)
        self.assertEqual(self.request(1, "prepare", self.ab, g, **bundle(g)).status_code, 409)

    def test_packages_exact_retry_expiry_refill_and_cross_group_claim(self):
        p = publication()
        receipt = self.ok(2, "publish", **p)
        self.assertEqual(self.request(2, "publish", **dict(p, op=uid())).status_code, 409)
        self.assertEqual(self.request(2, "publish", **dict(publication(), op=p["op"])).status_code, 409)
        self.assertEqual(self.request(2, "publish", **dict(publication(), expires=1)).status_code, 400)
        self.assertEqual(self.request(2, "publish", **dict(publication(), package="!")).status_code, 400)
        a, b = self.init(0, 2, self.ac), self.init(1, 2, self.bc)
        with patch("delivery.service.time.time", return_value=p["expires"] + 1):
            self.assertEqual(self.ok(2, "pool")["available"], 0)
            self.assertEqual(self.request(0, "claim", self.ac, a, op=uid()).status_code, 409)
        calls = [lambda: self.request(0, "claim", self.ac, a, op=uid()),
                 lambda: self.request(1, "claim", self.bc, b, op=uid())]
        results = race(*calls)
        self.assertEqual(sorted(r.status_code for r in results), [200, 409])
        self.assertEqual(self.ok(2, "publish", **p), receipt)
        self.assertEqual(self.ok(2, "pool")["available"], 0)
        self.ok(2, "publish", **publication())
        self.assertEqual(calls[next(i for i, r in enumerate(results) if r.status_code == 409)]().status_code, 200)
        self.assertEqual(Claim.objects.count(), 2)
        self.assertEqual(KeyPackage.objects.filter(consumed=True).count(), 2)

    def test_prepared_hidden_fenced_atomic_and_idempotent(self):
        g = self.claimed()
        args = self.ab, g
        intent = bundle(g)
        prepared = self.ok(0, "prepare", *args, **intent)
        self.assertEqual(prepared, self.ok(0, "prepare", *args, **intent))
        self.assertEqual(self.request(0, "prepare", *args, **bundle(g)).status_code, 423)
        self.assertEqual(self.request(1, "message", *args, **message(g, 0)).status_code, 423)
        events = self.ok(1, "events", *args, after=0)
        self.assertEqual((events["events"], events["current"], events["pending"]), ([], 0, True))
        proof = dict(op=intent["op"], digest=prepared["digest"])
        self.assertEqual(self.request(1, "activate", *args, **proof).status_code, 409)
        self.assertEqual(self.request(0, "activate", *args, **dict(proof, digest="b"*64)).status_code, 409)
        with patch.object(Entry, "save", side_effect=DatabaseError):
            self.assertEqual(self.request(0, "activate", *args, **proof).status_code, 503)
        self.assertEqual(self.ok(0, "reservation", *args, op=intent["op"]), prepared)
        activated = self.ok(0, "activate", *args, **proof)
        self.assertEqual(self.ok(0, "activate", *args, **proof), activated)
        self.assertEqual(self.request(0, "abort", *args, base=0, **proof).status_code, 409)
        events = self.ok(1, "events", *args, after=0)
        self.assertEqual(events["events"][0]["payload"], intent["payload"])
        self.assertEqual((events["head"], events["current"]), (1, 1))

    def test_absent_tombstone_and_prepared_abort(self):
        g = self.claimed()
        delayed = bundle(g)
        for prepared in (False, True):
            intent = bundle(g) if prepared else delayed
            if prepared:
                self.ok(0, "prepare", self.ab, g, **intent)
            status = self.ok(0, "reservation", self.ab, g, op=intent["op"])
            proof = dict(op=intent["op"], base=0, digest=status.get("digest"))
            for _ in range(2):
                self.assertEqual(self.ok(0, "abort", self.ab, g, **proof)["state"], "aborted")
            self.assertEqual(self.request(0, "prepare", self.ab, g, **intent).status_code, 409)
        self.assertEqual(Entry.objects.filter(state="aborted", payload__isnull=True).count(), 2)
        self.ok(0, "activate", self.ab, g, **self.prepare(g, 0))
        self.assertEqual(self.request(0, "prepare", self.ab, g, **delayed).status_code, 409)

    def test_messages_survive_ack_loss_rotation_and_cursor_retry(self):
        g = self.live()
        original = message(g)
        accepted = self.ok(1, "message", self.ab, g, **original)
        self.assertEqual(accepted["id"], 2)
        proof = self.prepare(g, 1)
        self.assertEqual(self.ok(1, "message", self.ab, g, **original), accepted)
        self.assertEqual(self.request(1, "message", self.ab, g, **message(g)).status_code, 423)
        self.ok(0, "activate", self.ab, g, **proof)
        self.assertEqual(self.ok(1, "message", self.ab, g, **original)["id"], 2)
        changed = dict(message(g), op=original["op"])
        self.assertEqual(self.request(1, "message", self.ab, g, **changed).status_code, 409)
        stale = message(g)
        self.assertEqual(self.request(1, "message", self.ab, g, **stale).status_code, 409)
        self.assertEqual(self.ok(1, "message-status", self.ab, g, op=stale["op"])["state"], "absent")
        status = self.ok(1, "message-status", self.ab, g, op=original["op"])
        self.assertEqual((status["id"], status["epoch"], status["current"]), (2, 1, 2))
        for _ in range(15):
            self.ok(0, "message", self.ab, g, **message(g, 2))
        for after, expected in [(0, range(1, 17)), (16, [17, 18])]:
            events = self.ok(1, "events", self.ab, g, after=after)
            self.assertEqual([row["id"] for row in events["events"]], list(expected))
        for n in (17, 5, 17):
            self.assertEqual(self.ok(1, "ack", self.ab, g, through=n)["through"], 17)
        self.assertEqual(self.ok(0, "events", self.ab, g, after=18)["peer_through"], 17)
        self.assertEqual(self.request(0, "ack", self.ab, g, through=19).status_code, 409)

    def test_legacy_boundary_and_strict_envelopes(self):
        url = f"/api/conversations/{self.ab}/messages/"
        post = lambda: self.clients[0].post(url, {"content": "legacy"}, content_type="application/json")
        self.assertEqual(post().status_code, 201)
        g = self.live()
        self.assertEqual(post().status_code, 409)
        detail = f"{url}{Message.objects.get().pk}/"
        self.assertEqual(self.clients[0].patch(detail, {"content": "plaintext"},
                                              content_type="application/json").status_code, 409)
        self.assertEqual(self.clients[0].post(detail + "reactions/", {"emoji": "👍"},
                                             content_type="application/json").status_code, 409)
        self.assertEqual(self.clients[1].get(url).json()["messages"][0]["content"], "legacy")
        for invalid in [
            dict(message(g), text="plaintext"), dict(message(g), base=True),
            dict(message(g), payload={"ciphertext": b64(b"plaintext")}),
            dict(message(g), payload={"content": "plaintext"}), message(uid()),
            dict(message(g), op="not-a-uuid"), dict(message(g), base=2),
        ]:
            self.assertEqual(self.request(1, "message", self.ab, g, **invalid).status_code, 400)
        self.assertFalse(Entry.objects.filter(kind="message").exists())
        self.ok(0, "revoke", password=self.password, generation=1)
        self.assertEqual(post().status_code, 409)
        self.assertEqual(Message.objects.count(), 1)

    def test_device_loss_retires_only_affected_groups_and_preserves_evidence(self):
        g = self.live()
        self.init(0, 2, self.ac)
        other = self.init(2, 3, self.cd)
        proof = self.prepare(g, 1, 1)
        self.ok(0, "publish", **publication())
        replacement = self.replacement()
        self.assertEqual(self.request(0, "enroll", **dict(replacement, replace=False)).status_code, 409)
        self.assertEqual(self.request(0, "enroll", **dict(replacement, token=self.tokens[0])).status_code, 409)
        self.assertFalse(Group.objects.filter(retired=True).exists())
        result = self.ok(0, "enroll", **replacement)
        self.assertEqual(result, self.ok(0, "enroll", **replacement))
        self.assertEqual(self.request(0, "enroll", **dict(replacement, replace=False)).status_code, 409)
        self.assertEqual(result["active"]["generation"], 2)
        self.assertEqual(self.request(0, "pool").status_code, 403)
        self.assertEqual(self.request(1, "activate", self.ab, g, **proof).status_code, 410)
        self.assertEqual(self.request(1, "events", self.ab, g, after=0).status_code, 410)
        self.assertEqual(self.ok(2, "directory", self.cd)["group"], other)
        self.assertEqual(Group.objects.filter(retired=True).count(), 2)
        self.assertTrue(Entry.objects.filter(group_id=g, state="prepared").exists())
        self.assertFalse(KeyPackage.objects.filter(consumed=False).exists())
        self.tokens[0] = replacement["token"]
        self.assertEqual(self.request(0, "initialize", self.ab, initiator=str(self.devices[0].identity),
                                      peer=str(self.devices[1].identity)).status_code, 409)
        self.devices[0] = Device.objects.get(owner=self.users[0], revoked=False)
        self.assertNotEqual(self.init(), g)
        self.assertEqual(self.request(0, "revoke", generation=1, password=self.password).status_code, 409)
        self.ok(0, "revoke", generation=2, password=self.password)
        self.assertEqual(self.request(0, "enroll", **replacement).status_code, 409)
        self.assertEqual(self.request(1, "directory", self.ab).status_code, 409)

    def test_distinct_and_overlapping_conversations_progress_while_same_one_waits(self):
        g = self.live()
        with ThreadPoolExecutor(max_workers=3) as pool:
            with transaction.atomic():
                lock_membership(self.users[0].pk, self.ab)
                blocked = pool.submit(worker, lambda: self.request(1, "events", self.ab, g, after=0))
                shared = pool.submit(worker, lambda: self.init(0, 2, self.ac))
                disjoint = pool.submit(worker, lambda: self.init(2, 3, self.cd))
                self.assertTrue(shared.result(timeout=5))
                self.assertTrue(disjoint.result(timeout=5))
                self.assertEqual(blocked.result(timeout=5).status_code, 503)
        self.assertEqual(self.ok(1, "events", self.ab, g, after=0)["head"], 1)

    def test_competing_commits_and_duplicate_message(self):
        g = self.live()
        msg = message(g)
        send = lambda: self.ok(0, "message", self.ab, g, **msg)
        a, b = race(send, send)
        self.assertEqual(a, b)
        left, right = race(lambda: self.request(1, "prepare", self.ab, g, **bundle(g, 1)),
                           lambda: self.request(0, "prepare", self.ab, g, **bundle(g, 1)))
        self.assertEqual(sorted([left.status_code, right.status_code]), [200, 423])
        self.assertEqual(Entry.objects.filter(state="prepared").count(), 1)
        self.assertEqual(Entry.objects.filter(kind="message").count(), 1)

    def test_two_replacements_race_activation_and_delivery(self):
        g = self.live()
        proof = self.prepare(g, 1)
        a, b, commit, send = race(
            lambda: self.request(0, "enroll", **self.replacement()),
            lambda: self.request(1, "enroll", **self.replacement()),
            lambda: self.request(0, "activate", self.ab, g, **proof),
            lambda: self.request(1, "message", self.ab, g, **message(g, 2)),
        )
        self.assertEqual((a.status_code, b.status_code), (200, 200))
        self.assertIn(commit.status_code, (200, 403, 410))
        self.assertIn(send.status_code, (200, 403, 410, 423))
        self.assertTrue(Group.objects.get(pk=g).retired)
        self.assertEqual(Entry.objects.filter(state="published").count(),
                         1 + (commit.status_code == 200) + (send.status_code == 200))
        self.assertEqual(self.request(0, "activate", self.ab, g, **proof).status_code, 403)

    def test_database_constraints(self):
        g = self.claimed()
        self.prepare(g, 0)
        with self.assertRaises(IntegrityError), transaction.atomic():
            Device.objects.create(owner=self.users[0], authority=1, generation=2,
                                  token_hash=secrets.token_hex(32), enrollment=uid())
        with self.assertRaises(IntegrityError), transaction.atomic():
            entry = Entry.objects.get()
            entry.pk = None
            entry.op = uid()
            entry.save()

    def test_snapshot_rollback_requires_external_advance_and_fresh_identities(self):
        g = self.live()
        pending = self.prepare(g, 1)
        self.ok(0, "publish", **publication())
        old = message(g, 2)
        cancelled = bundle(g, 2)
        # Model a snapshot by reverting exactly the suffix of the ledger in a savepoint.
        with transaction.atomic():
            self.ok(0, "activate", self.ab, g, **pending)
            self.ok(1, "message", self.ab, g, **old)
            self.ok(0, "abort", self.ab, g, op=cancelled["op"], base=2, digest=None)
            transaction.set_rollback(True)
        self.path.write_text("2")
        self.assertEqual(self.request(1, "message-status", self.ab, g, op=old["op"]).status_code, 503)
        self.assertEqual(self.request(0, "activate", self.ab, g, **pending).status_code, 503)
        self.assertEqual(self.request(0, "prepare", self.ab, g, **cancelled).status_code, 503)
        self.assertEqual(self.request(1, "context").status_code, 503)
        url = f"/api/conversations/{self.ac}/messages/"
        legacy = lambda: self.clients[0].post(url, {"content": "unsafe"}, content_type="application/json")
        self.assertEqual(legacy().status_code, 503)
        call_command("delivery_authority", "restore", expected=2)
        self.assertEqual(legacy().status_code, 409)
        self.assertEqual(self.request(1, "message-status", self.ab, g, op=old["op"]).status_code, 409)
        self.assertEqual(self.request(1, "pool", authority=2).status_code, 403)
        self.assertTrue(Entry.objects.filter(group_id=g, state="prepared").exists())
        self.assertFalse(KeyPackage.objects.filter(consumed=False).exists())
        self.assertEqual(Device.objects.filter(revoked=False).count(), 0)
        ids = []
        for i in (0, 1):
            enroll = dict(self.replacement(), replace=False, authority=2)
            ids.append(self.ok(i, "enroll", **enroll)["active"]["identity"])
            self.tokens[i] = enroll["token"]
        new = self.ok(0, "initialize", self.ab, initiator=ids[0], peer=ids[1], authority=2)
        self.assertNotEqual(new["group"], g)
        self.assertEqual(new["current"], 0)
        self.assertEqual(self.request(1, "message-status", self.ab, g, authority=2, op=old["op"]).status_code, 410)
        with self.assertRaises(CommandError):
            call_command("delivery_authority", "restore", expected=2)
        self.path.write_text("1")
        self.assertEqual(self.request(1, "context").status_code, 503)

    def test_missing_invalid_or_uninitialized_authority(self):
        self.path.unlink()
        self.assertEqual(self.request(0, "pool").status_code, 503)
        for value in ("0", "-1", "bad", "01", "1\n2"):
            self.path.write_text(value)
            self.assertEqual(self.request(0, "context").status_code, 503)
        self.path.write_text("1")
        with self.assertRaises(CommandError):
            call_command("delivery_authority", "initialize", expected=1)
        Authority.objects.all().delete()
        self.assertEqual(self.request(0, "context").status_code, 503)
        with self.assertRaises(CommandError):
            call_command("delivery_authority", "initialize", expected=1)

    def test_replace_vs_initialize_claim_and_publication(self):
        g = self.init(0, 2, self.ac)
        self.ok(2, "publish", **publication())
        switched, created, claimed, published = race(
            lambda: self.request(2, "enroll", **self.replacement()),
            lambda: self.request(1, "initialize", self.bc, initiator=str(self.devices[1].identity),
                                 peer=str(self.devices[2].identity)),
            lambda: self.request(0, "claim", self.ac, g, op=uid()),
            lambda: self.request(2, "publish", **publication()),
        )
        self.assertEqual(switched.status_code, 200)
        self.assertIn(created.status_code, (200, 409))
        self.assertIn(claimed.status_code, (200, 410))
        self.assertIn(published.status_code, (200, 403))
        self.assertFalse(Group.objects.filter(retired=False).exists())
        self.assertFalse(KeyPackage.objects.filter(consumed=False).exists())
        self.assertEqual(Claim.objects.count(), int(claimed.status_code == 200))

    def test_claim_rollback_and_reuse_across_group(self):
        group = self.claimed()
        op = str(Claim.objects.get(group_id=group).op)
        self.ok(2, "publish", **publication())
        second = self.init(0, 2, self.ac)
        self.assertEqual(self.request(0, "claim", self.ac, second, op=op).status_code, 409)
        self.assertEqual(self.ok(2, "pool")["available"], 1)
        self.ok(0, "claim", self.ac, second, op=uid())
        self.assertEqual(self.ok(2, "pool")["available"], 0)

    def test_first_enrollment_serialized(self):
        self.devices[0].delete()
        body = dict(self.replacement(), previous=0, replace=False)
        first, second = race(lambda: self.request(0, "enroll", **body),
                             lambda: self.request(0, "enroll", **dict(self.replacement(), previous=0, replace=False)))
        self.assertEqual(sorted([first.status_code, second.status_code]), [200, 409])
        self.assertEqual(Device.objects.filter(owner=self.users[0], revoked=False).count(), 1)

    def test_quota_blocks_new_admission_but_preserves_recovery(self):
        group = self.live()
        Group.objects.filter(pk=group).update(allocated=99999)
        proof = self.prepare(group, 1)
        self.ok(0, "activate", self.ab, group, **proof)
        self.assertEqual(self.request(1, "message", self.ab, group, **message(group, 2)).status_code, 409)
        self.assertEqual(self.ok(0, "activate", self.ab, group, **proof)["id"], 2)
        self.assertEqual(self.ok(1, "events", self.ab, group, after=0)["head"], 2)

    def test_initialize_vs_legacy_write(self):
        url = f"/api/conversations/{self.ab}/messages/"
        with ThreadPoolExecutor(max_workers=1) as pool:
            with transaction.atomic():
                group = self.init()
                write = pool.submit(worker, lambda: self.clients[1].post(
                    url, {"content": "legacy"}, content_type="application/json"))
            self.assertEqual(write.result(timeout=5).status_code, 409)
        self.assertFalse(Message.objects.exists())
        self.assertTrue(Group.objects.filter(pk=group).exists())
