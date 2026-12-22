"""Synthetic browser fixture. Run only against a dedicated mob01_* PostgreSQL DB.

Requires the existing backend venv and a migrated, otherwise empty test database.
Never loads .env. Writes session-free fixture metadata to an ignored local path.
"""
import json
import os
from pathlib import Path
import sys

assert os.environ.get("DJANGO_LOAD_DOTENV") == "false"
assert os.environ.get("DB_NAME", "").startswith("mob01_")
assert os.environ.get("DB_HOST") == "127.0.0.1"
assert os.environ.get("DB_PORT") and os.environ["DB_PORT"] != "5432"
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
import django  # noqa: E402
django.setup()
from django.conf import settings  # noqa: E402
from django.contrib.auth.models import User  # noqa: E402
from django.utils import timezone  # noqa: E402
from accounts.models import UserProfile  # noqa: E402
from messaging.models import Conversation, Message  # noqa: E402

assert settings.DATABASES["default"]["NAME"].startswith("mob01_")
assert not User.objects.exists(), "Fixture requires an empty synthetic database"
password = "MOB-01-Synthetic!Only-2026"
alice = User.objects.create_user("mob01_alice", password=password)
bob = User.objects.create_user("mob01_bob_" + "long_username_" * 7, password=password)
UserProfile.objects.filter(user=bob).update(display_name="Очень длинное имя собеседника / Midnight Crystal Developer"[:80])
conversation = Conversation.objects.create(member_one=alice, member_two=bob)
recent = [
    "Привет! Проверим мобильный DevChat?",
    "Да. Диалоги теперь занимают весь экран.",
    "А черновик остаётся, когда возвращаешься к списку?",
    "Проверим вместе — и светлую, и тёмную тему.",
    "Отлично. Начнём с небольшого сообщения ✨",
]
Message.objects.bulk_create([
    Message(conversation=conversation, sender=alice if i % 2 else bob,
            content=recent[i - 115] if i >= 115 else f"Synthetic history {i:03d} · Привет, DevChat!" + ("\n" + "longword" * 55 if i == 114 else ""))
    for i in range(120)
])
others = User.objects.bulk_create([User(username=f"mob01_contact_{i:02d}", password="!") for i in range(36)])
UserProfile.objects.bulk_create([UserProfile(user=user, display_name=f"DevChat contact {i:02d}") for i, user in enumerate(others)])
Conversation.objects.bulk_create([Conversation(member_one=alice, member_two=user) for user in others])
Conversation.objects.filter(pk=conversation.pk).update(updated_at=timezone.now())
output = Path(os.environ["MOB_FIXTURE_PATH"]).resolve()
workspace = Path(__file__).resolve().parents[1]
assert output.is_relative_to(workspace / ".pqs-test")
output.parent.mkdir(parents=True, exist_ok=True)
output.write_text(json.dumps({"alice": alice.username, "bob": bob.username, "password": password,
                             "primaryConversationId": conversation.pk}, indent=2), encoding="utf-8")
print("Synthetic MOB-01 fixture ready")
