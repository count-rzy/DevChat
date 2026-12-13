import base64
import hashlib
import secrets
import time

from .guards import lock_accounts, lock_membership, require, retire
from .ledger import sync, transition
from .models import Claim, Device, Group, KeyPackage
from .protocol import binary, token_hash


def describe(device):
    return {"account": device.owner_id, "generation": device.generation, "identity": device.identity}


def authenticate_device(device, token, authority):
    require(device and device.authority == authority and
            secrets.compare_digest(device.token_hash, token_hash(token)), "device_required", 403)
    return device


def lifecycle(account, action, data, authority):
    history = Device.objects.filter(owner=account)
    last = history.order_by("-generation").first()
    previous = last.generation if last else 0
    current = last if last and not last.revoked else None
    if current:
        require(current.authority == authority, "quarantined", 503)
    if action == "context":
        return {"previous": previous, "active": describe(current) if current else None}
    require(account.check_password(data["password"]), "reauth_required", 403)
    if action == "revoke":
        require(last and last.generation == data["generation"] and last.authority == authority,
                "device_changed", 409)
        if current:
            retire(current)
        return {"revoked": previous}
    digest = token_hash(data["token"])
    if current and current.enrollment == data["op"]:
        require(secrets.compare_digest(current.token_hash, digest) and data["previous"] == previous - 1
                and current.replacement == data["replace"],
                "operation_conflict", 409)
        return {"active": describe(current)}
    require(data["previous"] == previous, "device_changed", 409)
    require(data["replace"] == bool(current), "replacement_mismatch", 409)
    if current:
        retire(current)
    # Unique token and enrollment constraints also reject reuse after revocation.
    created = Device.objects.create(owner=account, authority=authority, generation=previous + 1,
                                    token_hash=digest, enrollment=data["op"], replacement=data["replace"])
    return {"active": describe(created)}


def available(device):
    return KeyPackage.objects.filter(device=device, consumed=False, expires__gt=int(time.time()))


def account_operation(owner, token, action, data, authority):
    account = lock_accounts([owner], exclusive=action in ("enroll", "revoke", "publish"))[owner]
    if action in ("enroll", "revoke", "context"):
        return lifecycle(account, action, data, authority)
    device = Device.objects.filter(owner=account, revoked=False).first()
    authenticate_device(device, token, authority)
    if action == "pool":
        return {"available": available(device).count()}
    raw = binary(data["package"])
    key = KeyPackage.objects.filter(device=device, op=data["op"]).first()
    if key:
        require(bytes(key.payload) == raw and key.expires == data["expires"], "operation_conflict", 409)
    else:
        now = int(time.time())
        require(now < data["expires"] <= now + 30 * 86400)
        require(available(device).count() < 32 and KeyPackage.objects.filter(device=device).count() < 4096,
                "pool_full", 409)
        key = KeyPackage.objects.create(device=device, op=data["op"], payload=raw,
                                        digest=hashlib.sha256(raw).hexdigest(), expires=data["expires"])
    return {"op": key.op, "key": key.pk, "expires": key.expires}


def claim(group, device, op):
    require(device.pk == group.initiator_id, "initiator_only", 403)
    prior = Claim.objects.filter(group=group).select_related("package").first()
    if prior:
        require(prior.op == op, "operation_conflict", 409)
        key = prior.package
    else:
        require(group.epoch == 0, "creation_complete", 409)
        key = available(group.peer).select_for_update(skip_locked=True).order_by("expires", "pk").first()
        require(key, "no_keypackage", 409)
        key.consumed = True
        key.save(update_fields=["consumed"])
        Claim.objects.create(group=group, device=device, op=op, package=key)
    return {"op": op, "key": key.pk, "owner": group.peer.owner_id, "expires": key.expires,
            "package": base64.b64encode(key.payload).decode("ascii")}


def conversation_operation(owner, token, conversation, action, data, authority):
    pair = lock_membership(owner, conversation)
    active = {d.owner_id: d for d in Device.objects.filter(owner_id__in=pair, revoked=False)}
    device = authenticate_device(active.get(owner), token, authority)
    groups = Group.objects.filter(conversation_id=conversation)
    group = groups.filter(retired=False).first()
    if "group" in data:
        require(group and group.pk == data["group"], "group_unavailable", 410)
    require(len(active) == 2 and all(d.authority == authority for d in active.values()),
            "peer_unavailable", 409)
    first, second = (active[pk] for pk in pair)
    if group:
        require((group.initiator_id, group.peer_id) == (first.pk, second.pk), "group_unavailable", 410)
    if action == "initialize":
        require((data["initiator"], data["peer"]) == (first.identity, second.identity),
                "device_changed", 409)
        if not group:
            group = Group.objects.create(initiator=first, peer=second, conversation_id=conversation)
    if action in ("directory", "initialize"):
        result = {"initiator": describe(first), "peer": describe(second)}
    elif action == "claim":
        result = claim(group, device, data["op"])
    elif action in ("events", "ack"):
        result = sync(group, device, action, data)
    else:
        result = transition(group, device, action, data)
    return {**result, "group": group.pk if group else None, "current": group.epoch if group else None}
