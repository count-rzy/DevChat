"""Lifecycle lock order: restore marker, accounts, conversations, packages."""
import re
from pathlib import Path

from django.conf import settings
from django.contrib.auth import get_user_model
from django.db import connection, transaction
from django.db.models import Q

from messaging.models import Conversation
from .models import Authority, Device, Group, KeyPackage

MAX_INT = 2**53 - 1


class Denied(Exception):
    def __init__(self, error, status=409):
        self.error = error
        self.status = status


def require(condition, error="invalid_request", status=400):
    if not condition:
        raise Denied(error, status)


def external_generation():
    try:
        path = Path(settings.E2EE_AUTHORITY_FILE)
        if path.is_absolute() and path.is_file():
            with path.open("rb") as source:
                data = source.read(32)
            if re.fullmatch(rb"[1-9][0-9]{0,15}\r?\n?", data) and int(data) <= MAX_INT:
                return int(data)
    except OSError:
        pass
    raise Denied("quarantined", 503)


def shared_rows(model, ids):
    # FOR KEY SHARE would allow non-key lifecycle updates. Names are model metadata.
    table = connection.ops.quote_name(model._meta.db_table)
    pk = connection.ops.quote_name(model._meta.pk.column)
    with connection.cursor() as cursor:
        cursor.execute(
            f"SELECT {pk} FROM {table} WHERE {pk} = ANY(%s) ORDER BY {pk} FOR SHARE",
            [list(ids)],
        )
        return [row[0] for row in cursor.fetchall()]


def authority(*, legacy=False):
    require(connection.vendor == "postgresql", "quarantined", 503)
    with connection.cursor() as cursor:
        cursor.execute("SET LOCAL lock_timeout = '2s'")
    if not shared_rows(Authority, [1]):
        if legacy and not settings.E2EE_AUTHORITY_FILE:
            return None  # Installation has never enabled delivery.
        raise Denied("quarantined", 503)
    marker = Authority.objects.get(pk=1)
    require(marker.generation == external_generation(), "quarantined", 503)
    return marker


def _legacy_allowed(marker, conversation):
    if marker and conversation.pk <= marker.legacy_cutoff:
        return False
    return not Group.objects.filter(conversation=conversation).exists()


def legacy_writable(conversation):
    """Member-only advisory snapshot. Writers must still recheck under lock."""
    try:
        with transaction.atomic():
            return _legacy_allowed(authority(legacy=True), conversation)
    except Denied:
        return False


def legacy_write(user, conversation_id):
    """Called inside the same atomic block as each legacy content write."""
    try:
        marker = authority(legacy=True)
    except Denied as error:
        return error
    conversation = Conversation.objects.select_for_update().filter(pk=conversation_id).first()
    if not conversation or not conversation.includes(user):
        return Denied("not_found", 404)
    if not _legacy_allowed(marker, conversation):
        return Denied("encrypted_only")
    return None


def lock_accounts(ids, *, exclusive=False):
    users = get_user_model()
    if exclusive:
        rows = users.objects.select_for_update().filter(pk__in=ids).order_by("pk")
    else:
        shared_rows(users, ids)
        rows = users.objects.filter(pk__in=ids)
    accounts = {row.pk: row for row in rows if row.is_active}
    require(set(accounts) == set(ids), "not_found", 404)
    return accounts


def lock_membership(user_id, conversation_id):
    # Snapshot is for lock discovery only. Never trust membership before rechecking.
    pair = Conversation.objects.filter(pk=conversation_id).values_list(
        "member_one_id", "member_two_id"
    ).first()
    require(pair and user_id in pair, "not_found", 404)
    lock_accounts(pair)
    current = Conversation.objects.select_for_update().filter(pk=conversation_id).values_list(
        "member_one_id", "member_two_id"
    ).first()
    require(current == pair, "not_found", 404)
    return pair


def retire(device):
    # Caller holds exclusive account lock, so no new group can reference this generation.
    affected = Group.objects.filter(Q(initiator=device) | Q(peer=device), retired=False)
    list(Conversation.objects.select_for_update().filter(
        pk__in=affected.values("conversation_id")
    ).order_by("pk").values_list("pk", flat=True))
    affected.update(retired=True)
    KeyPackage.objects.filter(device=device, consumed=False).update(consumed=True)
    device.revoked = True
    device.save(update_fields=["revoked"])
