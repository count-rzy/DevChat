"""Synthetic PostgreSQL test profile; never load the developer .env."""
import os

os.environ["DJANGO_LOAD_DOTENV"] = "false"
os.environ["DJANGO_ENV"] = "development"
os.environ["DJANGO_DEBUG"] = "false"
os.environ["DJANGO_SECRET_KEY"] = "synthetic-tests-only-7A4b9C2d6E8f0G3h5I1j4K7l9M2n6O8p"
os.environ["DB_NAME"] = "pqs02_synthetic"
os.environ["DB_USER"] = "pqs02"
os.environ["DB_PASSWORD"] = "pqs02-synthetic-only"
os.environ["DB_HOST"] = "127.0.0.1"
os.environ["DB_PORT"] = os.getenv("PQS_TEST_DB_PORT", "55432")
os.environ["DB_SSLMODE"] = "disable"
# Only a dedicated local Redis instance is allowed by this profile.
os.environ["REDIS_CACHE_URL"] = "redis://127.0.0.1:56379/14" if os.getenv("PQS_TEST_REDIS") == "1" else ""
os.environ["REDIS_CHANNEL_URL"] = "redis://127.0.0.1:56379/15" if os.getenv("PQS_TEST_REDIS") == "1" else ""
from .settings import *  # noqa: F403,E402

DATABASES["default"]["TEST"] = {"NAME": "test_pqs02_synthetic"}  # noqa: F405
PASSWORD_HASHERS = ["django.contrib.auth.hashers.PBKDF2PasswordHasher"]
