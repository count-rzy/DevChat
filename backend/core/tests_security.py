import json
from django.core.exceptions import ImproperlyConfigured
from django.test import SimpleTestCase
from config.security import deployment_settings


def production_env():
    return {
        "DJANGO_ENV":"production",
        "DJANGO_SECRET_KEY":"synthetic-production-check-7A4b9C2d6E8f0G3h5I1j4K7l9M2n6O8p",
        "DJANGO_ALLOWED_HOSTS":"chat.example.test",
        "CSRF_TRUSTED_ORIGINS":"https://chat.example.test",
        "CORS_ALLOWED_ORIGINS":"https://chat.example.test",
        "REDIS_CACHE_URL":"rediss://pqs:synthetic@redis.example.test:6379/0",
        "REDIS_CHANNEL_URL":"rediss://pqs:synthetic@redis.example.test:6379/1",
        "DB_HOST":"db.example.test", "DB_SSLMODE":"verify-full", "DB_SSLROOTCERT":"synthetic-ca.pem",
    }


class DeploymentSettingsTests(SimpleTestCase):
    def test_missing_environment_fails_closed(self):
        with self.assertRaises(ImproperlyConfigured):
            deployment_settings({})

    def test_production_controls(self):
        settings = deployment_settings(production_env())
        for name in ("SECURE_SSL_REDIRECT", "SESSION_COOKIE_SECURE", "CSRF_COOKIE_SECURE"):
            self.assertTrue(settings[name])
        self.assertGreater(settings["SECURE_HSTS_SECONDS"], 0)
        self.assertIsNone(settings["SECURE_PROXY_SSL_HEADER"])
        self.assertFalse(settings["USE_X_FORWARDED_HOST"])
        self.assertEqual(settings["CACHES"]["default"]["OPTIONS"]["ssl_cert_reqs"], "required")
        self.assertTrue(settings["CHANNEL_LAYERS"]["default"]["CONFIG"]["hosts"][0]["ssl_check_hostname"])

    def test_channel_read_timeout_exceeds_blocking_receive_without_weakening_cache_limits(self):
        from channels_redis.core import RedisChannelLayer

        settings = deployment_settings(production_env())
        host = settings["CHANNEL_LAYERS"]["default"]["CONFIG"]["hosts"][0]
        self.assertGreater(host["socket_timeout"], RedisChannelLayer.brpop_timeout)
        self.assertEqual(host["socket_connect_timeout"], 3)
        self.assertEqual(settings["CACHES"]["default"]["OPTIONS"]["socket_timeout"], 3)
        self.assertTrue(host["ssl_check_hostname"])
        self.assertEqual(host["ssl_cert_reqs"], "required")

    def test_invalid_production_inputs(self):
        cases = [
            ("DJANGO_DEBUG","true"), ("DJANGO_HSTS_SECONDS","0"),
            ("DJANGO_HSTS_PRELOAD","true"),
            ("REDIS_CACHE_URL","rediss://other:synthetic@REDIS.example.test:6379/01"), ("DJANGO_SECRET_KEY","short"),
            ("DJANGO_ALLOWED_HOSTS","*"), ("DJANGO_ALLOWED_HOSTS","localhost"),
            ("DJANGO_ALLOWED_HOSTS",".example.test"),
            ("CSRF_TRUSTED_ORIGINS","https://localhost"),
            ("CSRF_TRUSTED_ORIGINS","https://127.0.0.1"),
            ("CSRF_TRUSTED_ORIGINS","https://[::1]"),
            ("CSRF_TRUSTED_ORIGINS","http://chat.example.test"),
            ("CSRF_TRUSTED_ORIGINS","https://*.example.test"),
            ("CORS_ALLOWED_ORIGINS","https://chat.example.test/path"),
            ("REDIS_CACHE_URL","redis://redis.example.test/0"),
            ("REDIS_CACHE_URL","rediss://redis.example.test/0?ssl_cert_reqs=none"),
            ("REDIS_CACHE_URL",""), ("DB_SSLMODE","require"), ("DB_SSLROOTCERT",""),
            ("DJANGO_SECRET_KEY_FALLBACKS",'"not-array"'),
        ]
        for name, value in cases:
            with self.subTest(name=name, value=value):
                env = production_env(); env[name] = value
                with self.assertRaises(ImproperlyConfigured):
                    deployment_settings(env)

    def test_development_is_explicit_and_local(self):
        settings = deployment_settings({"DJANGO_ENV":"development"})
        self.assertIn("http://localhost:3000", settings["CSRF_TRUSTED_ORIGINS"])
        self.assertNotIn("CHANNEL_LAYERS", settings)
        self.assertFalse(settings["SECURE_SSL_REDIRECT"])

    def test_planned_rotation(self):
        env = production_env()
        env["DJANGO_SECRET_KEY_FALLBACKS"] = json.dumps(["old-synthetic-only-" + "Abc123xyZ9"*6])
        self.assertEqual(len(deployment_settings(env)["SECRET_KEY_FALLBACKS"]), 1)
