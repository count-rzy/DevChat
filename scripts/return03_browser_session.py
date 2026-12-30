"""Expire one synthetic browser session; no HTTP test endpoint or dotenv loading."""
import json
import os
from pathlib import Path
import sys

if os.environ.get("DJANGO_LOAD_DOTENV") != "false":
    raise RuntimeError("Dotenv must be disabled")
if (os.environ.get("DB_NAME") != "mob01_return03"
        or os.environ.get("DB_HOST") != "127.0.0.1"
        or os.environ.get("DB_PORT") != "29443"):
    raise RuntimeError("Only the dedicated RETURN-03 synthetic database is allowed")
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
os.environ["DJANGO_SETTINGS_MODULE"] = "config.settings"
import django  # noqa: E402
django.setup()
from django.conf import settings  # noqa: E402
from django.contrib.sessions.models import Session  # noqa: E402
from django.utils import timezone  # noqa: E402
from datetime import timedelta  # noqa: E402

if settings.DATABASES["default"]["NAME"] != "mob01_return03":
    raise RuntimeError("Unexpected database configuration")
key = json.load(sys.stdin)["session"]
if not isinstance(key, str) or not 20 <= len(key) <= 40:
    raise ValueError("Invalid synthetic session key")
if Session.objects.filter(session_key=key).update(expire_date=timezone.now() - timedelta(seconds=1)) != 1:
    raise RuntimeError("Synthetic session not found")
print("Synthetic session expired")
