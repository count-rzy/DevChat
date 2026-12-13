"""PostgreSQL delivery ledger. No MLS private keys or plaintext message fields."""
import uuid

from django.conf import settings
from django.db import models
from django.db.models import Q

from messaging.models import Conversation


class Authority(models.Model):
    id = models.PositiveSmallIntegerField(primary_key=True, default=1)
    generation = models.PositiveBigIntegerField()
    legacy_cutoff = models.PositiveBigIntegerField(default=0)

    class Meta:
        constraints = [models.CheckConstraint(condition=Q(id=1, generation__gt=0), name="ds_singleton")]


class Device(models.Model):
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    identity = models.UUIDField(default=uuid.uuid4, unique=True)
    authority = models.PositiveBigIntegerField()
    generation = models.PositiveBigIntegerField()
    enrollment = models.UUIDField()
    replacement = models.BooleanField(default=False)
    token_hash = models.CharField(max_length=64, unique=True)
    revoked = models.BooleanField(default=False)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["owner"], condition=Q(revoked=False), name="ds_active_device"),
            models.UniqueConstraint(fields=["owner", "generation"], name="ds_generation"),
            models.UniqueConstraint(fields=["owner", "enrollment"], name="ds_enrollment"),
        ]


class Group(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    conversation = models.ForeignKey(Conversation, on_delete=models.PROTECT)
    initiator = models.ForeignKey(Device, on_delete=models.PROTECT, related_name="+")
    peer = models.ForeignKey(Device, on_delete=models.PROTECT, related_name="+")
    retired = models.BooleanField(default=False)
    epoch = models.PositiveBigIntegerField(default=0)
    cursor = models.PositiveBigIntegerField(default=0)
    allocated = models.PositiveIntegerField(default=0)
    initiator_ack = models.PositiveBigIntegerField(default=0)
    peer_ack = models.PositiveBigIntegerField(default=0)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["conversation"], condition=Q(retired=False), name="ds_live_group"),
            models.UniqueConstraint(fields=["conversation", "initiator", "peer"], name="ds_pair_generation"),
            models.CheckConstraint(condition=~Q(initiator=models.F("peer")), name="ds_distinct_devices"),
        ]


class KeyPackage(models.Model):
    """The publication itself is the durable receipt, including after consumption."""
    device = models.ForeignKey(Device, on_delete=models.PROTECT)
    op = models.UUIDField()
    payload = models.BinaryField()
    digest = models.CharField(max_length=64, unique=True)
    expires = models.PositiveBigIntegerField()
    consumed = models.BooleanField(default=False)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["device", "op"], name="ds_publication")]
        indexes = [models.Index(fields=["device", "consumed", "expires"], name="ds_pool")]


class Claim(models.Model):
    group = models.OneToOneField(Group, on_delete=models.PROTECT)
    device = models.ForeignKey(Device, on_delete=models.PROTECT)
    op = models.UUIDField()
    package = models.OneToOneField(KeyPackage, on_delete=models.PROTECT)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["device", "op"], name="ds_claim")]


class Entry(models.Model):
    """Reservation, tombstone or immutable event. Only published rows have a sequence."""
    group = models.ForeignKey(Group, on_delete=models.PROTECT)
    device = models.ForeignKey(Device, on_delete=models.PROTECT)
    op = models.UUIDField()
    kind = models.CharField(max_length=8)
    base = models.PositiveBigIntegerField()
    digest = models.CharField(max_length=64)
    payload = models.JSONField(null=True)
    state = models.CharField(max_length=10)
    sequence = models.PositiveBigIntegerField(null=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["device", "op"], name="ds_attempt"),
            models.UniqueConstraint(fields=["group", "sequence"], name="ds_sequence"),
            models.UniqueConstraint(fields=["group"], condition=Q(state="prepared"), name="ds_pending"),
            models.CheckConstraint(
                condition=(
                    Q(state="published", sequence__isnull=False, kind__in=["message", "commit"], payload__isnull=False)
                    | Q(state="prepared", sequence__isnull=True, kind="commit", payload__isnull=False)
                    | Q(state="aborted", sequence__isnull=True, kind="commit", payload__isnull=True)
                ), name="ds_entry_shape",
            ),
        ]
