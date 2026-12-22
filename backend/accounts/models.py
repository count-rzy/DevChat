
import hashlib
import secrets
from datetime import timedelta
import uuid

from django.contrib.auth.models import User
from django.db import models
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.utils import timezone
from django.db.models import Q


def generate_invite_code():
    return secrets.token_urlsafe(12)


def invite_digest(code):
    # High-entropy bearer tokens, not user passwords. No custom cryptography.
    return hashlib.sha256(code.encode("utf-8")).hexdigest()


def default_invite_expiry():
    return timezone.now() + timedelta(days=7)


class InviteCodeQuerySet(models.QuerySet):
    def available(self):
        return self.filter(is_used=False, revoked_at__isnull=True).filter(
            Q(expires_at__isnull=True) | Q(expires_at__gt=timezone.now())
        )


def avatar_upload_to(instance, filename):
    return f"avatars/{uuid.uuid4().hex}.webp"


class InviteCode(models.Model):
    code = models.CharField(
        max_length=32,
        unique=True,
        default=generate_invite_code,
    )
    code_digest = models.CharField(max_length=64, unique=True, null=True, editable=False)
    expires_at = models.DateTimeField(null=True, blank=True, default=default_invite_expiry)
    revoked_at = models.DateTimeField(null=True, blank=True, editable=False)
    objects = InviteCodeQuerySet.as_manager()
    is_used = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        status = "used" if self.is_used else "available"
        return f"Invite #{self.pk} ({status})"

    def save(self, *args, **kwargs):
        self.code_digest = invite_digest(self.code)
        if kwargs.get("update_fields") is not None:
            kwargs["update_fields"] = set(kwargs["update_fields"]) | {"code_digest"}
        super().save(*args, **kwargs)


class UserProfile(models.Model):
    LANGUAGE_CHOICES = [("en", "English"), ("ru", "Russian")]

    user = models.OneToOneField(
        "auth.User",
        on_delete=models.CASCADE,
        related_name="profile",
    )
    display_name = models.CharField(max_length=80, blank=True)
    description = models.CharField(max_length=500, blank=True)
    preferred_language = models.CharField(
        max_length=2,
        choices=LANGUAGE_CHOICES,
        default="en",
    )
    avatar = models.ImageField(
        upload_to=avatar_upload_to,
        blank=True,
        null=True,
        max_length=80,
    )

    def __str__(self):
        return self.display_name or self.user.get_username()


@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    if created:
        UserProfile.objects.get_or_create(user=instance)
