import json
from datetime import timedelta
from django.contrib.auth.models import User
from django.core.cache import cache
from django.test import TestCase, TransactionTestCase
from django.db import connection
from django.db.migrations.executor import MigrationExecutor
from django.utils import timezone
from .models import InviteCode, invite_digest


class InvitationSecurityTests(TestCase):
    def tearDown(self):
        cache.clear()

    def test_digest_and_expiry_defaults(self):
        invite = InviteCode.objects.create()
        self.assertEqual(invite.code_digest, invite_digest(invite.code))
        self.assertGreater(invite.expires_at, timezone.now()+timedelta(days=6))
        self.assertNotIn(invite.code, str(invite))

    def test_expired_and_revoked_codes_rejected(self):
        for fields in ({"expires_at":timezone.now()-timedelta(seconds=1)}, {"revoked_at":timezone.now()}):
            invite = InviteCode.objects.create(**fields)
            response = self.client.post("/api/accounts/register/", data=json.dumps({
                "username":"synthetic-new-user", "password":"Synthetic!LongPassphrase2026", "invite_code":invite.code,
            }), content_type="application/json")
            self.assertEqual(response.status_code, 400)
            invite.refresh_from_db()
            self.assertFalse(invite.is_used)

    def test_legacy_no_expiry_invite_is_preserved(self):
        invite = InviteCode.objects.create(expires_at=None)
        response = self.client.post("/api/accounts/register/", data=json.dumps({
            "username":"synthetic-legacy", "password":"Synthetic!LongPassphrase2026", "invite_code":invite.code,
        }), content_type="application/json")
        self.assertEqual(response.status_code, 201)

    def test_private_api_headers_on_success_and_denial(self):
        for path in ("/api/accounts/csrf/", "/api/accounts/me/", "/api/conversations/"):
            response = self.client.get(path)
            self.assertEqual(response["Cache-Control"], "private, no-store")
            self.assertIn("Cookie", response["Vary"])

    def test_stranger_profile_and_avatar_denied(self):
        first = User.objects.create_user("private-owner")
        second = User.objects.create_user("private-stranger")
        self.client.force_login(second)
        for path in (f"/api/accounts/users/{first.pk}/", f"/api/accounts/users/{first.pk}/avatar/"):
            self.assertEqual(self.client.get(path).status_code, 404)


class InvitationMigrationTests(TransactionTestCase):
    def test_existing_code_and_validity_survive_additive_migration(self):
        executor = MigrationExecutor(connection)
        old = [("accounts", "0003_userprofile_avatar")]
        target = [("accounts", "0004_invitation_lifecycle")]
        executor.migrate(old)
        try:
            Invite = executor.loader.project_state(old).apps.get_model("accounts", "InviteCode")
            legacy = Invite.objects.create(code="synthetic-existing-invite", is_used=False)
            executor = MigrationExecutor(connection)
            executor.migrate(target)
            invite = InviteCode.objects.get(pk=legacy.pk)
            self.assertEqual(invite.code, "synthetic-existing-invite")
            self.assertEqual(invite.code_digest, invite_digest(invite.code))
            self.assertIsNone(invite.expires_at)
            self.assertIsNone(invite.revoked_at)
            self.assertFalse(invite.is_used)
        finally:
            MigrationExecutor(connection).migrate(target)


class IntegrationDiscoveryPrivacyTests(TestCase):
    def setUp(self):
        cache.clear()
        self.viewer = User.objects.create_user("integration-viewer")
        self.target = User.objects.create_user("integration-target")
        self.client.force_login(self.viewer)

    def tearDown(self):
        cache.clear()

    def test_directory_parameters_never_enable_listing(self):
        for query in ({}, {"page": "1", "limit": "1000"},
                      {"search": "integration"}, {"username__startswith": "integration"},
                      {"username": "integration"}, {"username": "%"},
                      {"username": "*"}, {"username": "x" * 151}):
            with self.subTest(query=query):
                response = self.client.get("/api/accounts/users/", query)
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.json(), {"user": None})
                self.assertEqual(response["Cache-Control"], "private, no-store")

    def test_lookup_grant_does_not_reveal_profile_and_expiry_denies_creation(self):
        from accounts.throttling import discovery_grant_key
        response = self.client.get("/api/accounts/users/", {"username": self.target.username})
        self.assertEqual(set(response.json()["user"]), {"id", "username", "display_name"})
        for suffix in ("", "avatar/"):
            self.assertEqual(self.client.get(f"/api/accounts/users/{self.target.pk}/{suffix}").status_code, 404)
        # Simulate Redis expiry of the five-minute grant without sleeping.
        cache.delete(discovery_grant_key(self.viewer.pk, self.target.pk))
        response = self.client.post("/api/conversations/", data=json.dumps({"other_user_id": self.target.pk}), content_type="application/json")
        self.assertEqual(response.status_code, 404)

    def test_ip_limit_is_shared_across_authenticated_accounts(self):
        from django.test import Client
        for index in range(5):
            viewer = User.objects.create_user(f"ip-limit-viewer-{index}")
            client = Client()
            client.force_login(viewer)
            for _ in range(20):
                self.assertEqual(client.get("/api/accounts/users/", {"username": "missing"}, REMOTE_ADDR="192.0.2.86").status_code, 200)
        limited = self.client.get("/api/accounts/users/", {"username": self.target.username}, REMOTE_ADDR="192.0.2.86")
        self.assertEqual(limited.status_code, 429)
        self.assertEqual(limited["Retry-After"], "3600")
