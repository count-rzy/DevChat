import asyncio
import json
import time
from datetime import timedelta
from unittest.mock import patch, AsyncMock

from asgiref.sync import async_to_sync, sync_to_async
from channels.layers import get_channel_layer
from channels.testing import WebsocketCommunicator
from django.conf import settings
from django.contrib.auth.models import User
from django.contrib.sessions.models import Session
from django.db import connection
from django.test import Client, TransactionTestCase
from django.test.utils import CaptureQueriesContext
from django.utils import timezone

from config.asgi import application
from .consumers import authorized_user
from .events import conversation_group_name
from .models import Conversation, Message


class WebSocketAuthorizationTests(TransactionTestCase):
    def setUp(self):
        self.alice = User.objects.create_user("security-alice", password="synthetic-only")
        self.bob = User.objects.create_user("security-bob", password="synthetic-only")
        self.carol = User.objects.create_user("security-carol", password="synthetic-only")
        self.conversation = Conversation.objects.create(member_one=self.alice, member_two=self.bob)
        self.message = Message.objects.create(conversation=self.conversation, sender=self.bob, content="synthetic")

    def client_socket(self, user=None):
        client = Client()
        client.force_login(user or self.alice)
        cookie = client.cookies[settings.SESSION_COOKIE_NAME].value
        return client, WebsocketCommunicator(application,
            f"/ws/conversations/{self.conversation.pk}/", headers=[
                (b"origin", b"http://localhost:3000"),
                (b"cookie", f"{settings.SESSION_COOKIE_NAME}={cookie}".encode()),
            ])

    def revoke(self, client, cause):
        if cause == "logout":
            client.logout()
        elif cause == "expiry":
            Session.objects.filter(session_key=client.session.session_key).update(expire_date=timezone.now()-timedelta(seconds=1))
        elif cause == "password":
            self.alice.set_password("changed-synthetic-only")
            self.alice.save(update_fields=["password"])
        elif cause == "inactive":
            User.objects.filter(pk=self.alice.pk).update(is_active=False)
        elif cause == "membership":
            Conversation.objects.filter(pk=self.conversation.pk).update(member_one=self.bob, member_two=self.carol)

    async def periodic_revocation(self, cause):
        with patch("messaging.consumers.SESSION_RECHECK_SECONDS", 0.03):
            client, socket = await sync_to_async(self.client_socket)()
            self.assertTrue((await socket.connect())[0])
            try:
                await sync_to_async(self.revoke)(client, cause)
                output = await socket.receive_output(timeout=5)
                self.assertEqual(output["type"], "websocket.close")
                self.assertEqual(output["code"], 4404 if cause == "membership" else 4401)
            finally:
                await socket.disconnect()

    def test_logout_without_ping(self):
        async_to_sync(self.periodic_revocation)("logout")

    def test_expiry_without_ping(self):
        async_to_sync(self.periodic_revocation)("expiry")

    def test_password_change_without_ping(self):
        async_to_sync(self.periodic_revocation)("password")

    def test_deactivation_without_ping(self):
        async_to_sync(self.periodic_revocation)("inactive")

    def test_membership_revocation_without_ping(self):
        async_to_sync(self.periodic_revocation)("membership")

    def test_outgoing_message_edit_delete_reaction_typing_read_after_logout(self):
        async_to_sync(self.outgoing_revocation)()

    async def outgoing_revocation(self):
        # Exercise actual HTTP persistence and Channels publishing, with the timer
        # deliberately too slow to be responsible for rejection.
        with patch("messaging.consumers.SESSION_RECHECK_SECONDS", 60):
            for action in ("message", "edit", "reaction", "typing", "read", "delete"):
                with self.subTest(action=action):
                    client, socket = await sync_to_async(self.client_socket)()
                    bob_client, bob_socket = await sync_to_async(self.client_socket)(self.bob)
                    self.assertTrue((await socket.connect())[0])
                    self.assertTrue((await bob_socket.connect())[0])
                    try:
                        await sync_to_async(client.logout)()
                        root = f"/api/conversations/{self.conversation.pk}/"
                        msg = f"{root}messages/{self.message.pk}/"
                        if action == "typing":
                            await bob_socket.send_json_to({"type": "typing", "is_typing": True})
                        else:
                            method, url, payload = {
                                "message": (bob_client.post, root+"messages/", {"content":"new synthetic"}),
                                "edit": (bob_client.patch, msg, {"content":"edited synthetic"}),
                                "reaction": (bob_client.post, msg+"reactions/", {"emoji":"\U0001f44d"}),
                                "read": (bob_client.post, root+"read/", {"message_id":self.message.pk}),
                                "delete": (bob_client.delete, msg, {}),
                            }[action]
                            response = await sync_to_async(method)(url, data=json.dumps(payload), content_type="application/json")
                            self.assertIn(response.status_code, (200, 201))
                        output = await socket.receive_output(timeout=5)
                        self.assertEqual(output, {"type":"websocket.close", "code":4401})
                        self.assertTrue(await socket.receive_nothing(timeout=0.05))
                    finally:
                        await socket.disconnect()
                        await bob_socket.disconnect()

    def test_incoming_typing_after_logout_is_not_broadcast(self):
        async_to_sync(self.incoming_revocation)()

    async def incoming_revocation(self):
        with patch("messaging.consumers.SESSION_RECHECK_SECONDS", 60):
            for value in (True, False):
                client, socket = await sync_to_async(self.client_socket)()
                _, bob_socket = await sync_to_async(self.client_socket)(self.bob)
                await socket.connect()
                await bob_socket.connect()
                try:
                    await sync_to_async(client.logout)()
                    await socket.send_json_to({"type":"typing", "is_typing":value})
                    self.assertEqual((await socket.receive_output(timeout=5))["code"], 4401)
                    self.assertTrue(await bob_socket.receive_nothing(timeout=0.1))
                finally:
                    await socket.disconnect()
                    await bob_socket.disconnect()

    def test_authorization_failure_closes_without_sending(self):
        async_to_sync(self.failure_closed)()

    async def failure_closed(self):
        _, socket = await sync_to_async(self.client_socket)()
        await socket.connect()
        try:
            with patch("messaging.consumers.authorized_user", AsyncMock(side_effect=RuntimeError("synthetic"))):
                await socket.send_json_to({"type":"typing", "is_typing":True})
                self.assertEqual((await socket.receive_output())["code"], 1011)
        finally:
            await socket.disconnect()

    def test_authorization_query_budget(self):
        client, _ = self.client_socket()
        key = client.session.session_key
        with CaptureQueriesContext(connection) as queries:
            user, denial = authorized_user.__wrapped__(key, self.alice.pk, self.conversation.pk)
        self.assertIsNone(denial)
        self.assertEqual(user.pk, self.alice.pk)
        self.assertEqual(len(queries), 3)

    def test_concurrent_fanout_and_task_cleanup(self):
        async_to_sync(self.fanout_and_cleanup)()

    async def fanout_and_cleanup(self):
        sockets = []
        started = time.monotonic()
        try:
            for _ in range(12):
                _, socket = await sync_to_async(self.client_socket)()
                self.assertTrue((await socket.connect())[0])
                sockets.append(socket)
            layer = get_channel_layer()
            for _ in range(5):
                await layer.group_send(conversation_group_name(self.conversation.pk), {
                    "type":"message.event", "event_type":"message.created", "message_id":self.message.pk,
                })
                outputs = await asyncio.gather(*(s.receive_json_from(timeout=10) for s in sockets))
                self.assertTrue(all(v["message"]["id"] == self.message.pk for v in outputs))
        finally:
            await asyncio.gather(*(s.disconnect() for s in sockets))
        self.assertFalse(any("_watch_authorization" in repr(t.get_coro()) for t in asyncio.all_tasks() if not t.done()))
        print(f"PQS fanout: 12 sockets, 60 deliveries, {time.monotonic()-started:.2f}s; no watcher leaks")

    def test_rotation_keeps_active_socket_and_http_refresh_allows_reconnect(self):
        async_to_sync(self.rotation)()

    async def rotation(self):
        client, socket = await sync_to_async(self.client_socket)()
        await socket.connect()
        try:
            with self.settings(SECRET_KEY="new-synthetic-rotation-key-" + "A7b8C9d0"*8,
                               SECRET_KEY_FALLBACKS=[settings.SECRET_KEY]):
                await socket.send_json_to({"type":"ping"})
                self.assertEqual(await socket.receive_json_from(), {"type":"pong"})
                response = await sync_to_async(client.get)("/api/accounts/me/")
                self.assertEqual(response.status_code, 200)
                cookie = client.cookies[settings.SESSION_COOKIE_NAME].value
                reconnect = WebsocketCommunicator(application,
                    f"/ws/conversations/{self.conversation.pk}/", headers=[
                        (b"origin", b"http://localhost:3000"),
                        (b"cookie", f"{settings.SESSION_COOKIE_NAME}={cookie}".encode()),
                    ])
                self.assertTrue((await reconnect.connect())[0])
                await reconnect.disconnect()
        finally:
            await socket.disconnect()

    def test_timer_and_event_gate_serialize_revocation(self):
        async_to_sync(self.revocation_race)()

    async def revocation_race(self):
        client, socket = await sync_to_async(self.client_socket)()
        started, release = asyncio.Event(), asyncio.Event()
        active = 0
        maximum = 0
        async def delayed_authorization(*args):
            nonlocal active, maximum
            active += 1
            maximum = max(maximum, active)
            started.set()
            try:
                await release.wait()
                return await authorized_user(*args)
            finally:
                active -= 1
        with patch("messaging.consumers.SESSION_RECHECK_SECONDS", 0.01):
            await socket.connect()
            try:
                with patch("messaging.consumers.authorized_user", delayed_authorization):
                    await asyncio.wait_for(started.wait(), timeout=5)
                    await sync_to_async(client.logout)()
                    await get_channel_layer().group_send(conversation_group_name(self.conversation.pk), {
                        "type":"message.event", "event_type":"message.created", "message_id":self.message.pk,
                    })
                    await socket.send_json_to({"type":"typing", "is_typing":True})
                    release.set()
                    self.assertEqual(await socket.receive_output(timeout=5), {"type":"websocket.close", "code":4401})
                    self.assertTrue(await socket.receive_nothing(timeout=0.05))
                    self.assertEqual(maximum, 1)
            finally:
                release.set()
                await socket.disconnect()

    def test_group_cleanup_failure_still_closes_and_cancels_watcher(self):
        async_to_sync(self.cleanup_failure)()

    async def cleanup_failure(self):
        _, socket = await sync_to_async(self.client_socket)()
        await socket.connect()
        layer = get_channel_layer()
        try:
            with patch.object(layer, "group_discard", AsyncMock(side_effect=RuntimeError("synthetic"))), \
                 patch("messaging.consumers.authorized_user", AsyncMock(side_effect=RuntimeError("synthetic"))):
                await socket.send_json_to({"type":"ping"})
                self.assertEqual((await socket.receive_output(timeout=5))["code"], 1011)
                await socket.disconnect()
            self.assertFalse(any("_watch_authorization" in repr(t.get_coro()) for t in asyncio.all_tasks() if not t.done()))
        finally:
            await socket.disconnect()
