from django.test import TransactionTestCase, override_settings

from . import tests as fixtures
from .models import Authority


class ModeTests(TransactionTestCase):
    # Reuse the setup without rediscovering the baseline tests.
    setUp = fixtures.DeliveryTests.setUp
    pair = fixtures.DeliveryTests.pair
    request = fixtures.DeliveryTests.request
    ok = fixtures.DeliveryTests.ok
    init = fixtures.DeliveryTests.init

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.password = fixtures.secrets.token_urlsafe()
        cls.encoded = fixtures.make_password(cls.password)

    def test_legacy_policy(self):
        def writable(pk):
            response = self.clients[0].get(f"/api/conversations/{pk}/")
            self.assertEqual(response.status_code, 200)
            return response.json()["conversation"]["legacy_writable"]

        self.assertTrue(writable(self.ab))
        self.init()
        self.assertFalse(writable(self.ab))
        self.assertTrue(writable(self.ac))
        self.ok(1, "revoke", generation=1, password=self.password)
        self.assertFalse(writable(self.ab))
        with override_settings(E2EE_AUTHORITY_FILE=""):
            self.assertFalse(writable(self.ac))
        Authority.objects.filter(pk=1).update(legacy_cutoff=self.ac)
        self.assertFalse(writable(self.ac))
        self.assertEqual(self.clients[2].get(f"/api/conversations/{self.ab}/").status_code, 404)
