"""Offline operator action only. Never run automatically at startup."""
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from delivery.guards import Denied, external_generation
from delivery.models import Authority, Device, Group, KeyPackage
from messaging.models import Conversation


class Command(BaseCommand):
    help = "Bind a fresh delivery ledger or retire all restored generations offline."

    def add_arguments(self, parser):
        parser.add_argument("action", choices=("initialize", "restore"))
        parser.add_argument("--expected", type=int, required=True)

    @transaction.atomic
    def handle(self, action, expected, **options):
        marker = Authority.objects.select_for_update().first()
        try:
            generation = external_generation()
        except Denied as error:
            raise CommandError(error.error) from error
        if generation != expected:
            raise CommandError("External generation mismatch")
        if action == "initialize":
            if marker or generation != 1 or Device.objects.exists() or Group.objects.exists():
                raise CommandError("Initialization requires an unused ledger and generation 1")
            Authority.objects.create(generation=1)
            return
        if generation <= (marker.generation if marker else 1):
            raise CommandError("Restore requires a strictly higher external generation")
        # Even the first group row may be missing from the backup. Fence old conversations.
        cutoff = Conversation.objects.order_by("-pk").values_list("pk", flat=True).first() or 0
        Group.objects.filter(retired=False).update(retired=True)
        Device.objects.filter(revoked=False).update(revoked=True)
        KeyPackage.objects.filter(consumed=False).update(consumed=True)
        Authority.objects.update_or_create(pk=1, defaults={
            "generation": generation,
            "legacy_cutoff": max(cutoff, marker.legacy_cutoff if marker else 0),
        })
