from pathlib import Path
from tempfile import TemporaryDirectory

from django.core.exceptions import ImproperlyConfigured
from django.test import SimpleTestCase

from config.development import development_secret
from config.security import deployment_settings


class DevelopmentSessionSettingsTests(SimpleTestCase):
    def test_key_survives_restart_and_invalid_file_is_not_rotated(self):
        with TemporaryDirectory() as folder:
            path = Path(folder) / "key"
            first = development_secret(path)
            self.assertEqual(first, development_secret(path))
            path.write_text("invalid", encoding="ascii")
            with self.assertRaises(ImproperlyConfigured):
                development_secret(path)
            self.assertEqual(path.read_text(), "invalid")

    def test_production_still_rejects_missing_key(self):
        with self.assertRaises(ImproperlyConfigured):
            deployment_settings({"DJANGO_ENV": "production"})
