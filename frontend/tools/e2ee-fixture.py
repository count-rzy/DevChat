"""One loopback Django instance for the 04B browser gate. Never use application settings."""
import base64
import json
import os
from pathlib import Path
import secrets
import sys
import threading
import uuid
from wsgiref.simple_server import make_server, WSGIRequestHandler

import psycopg

root = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(root / "backend"))
state = root / ".pqs-test" / ("chrome04b-" + uuid.uuid4().hex)
state.mkdir(parents=True)
counter = state / "authority"
counter.write_text("1")
os.environ.update(DJANGO_SETTINGS_MODULE="config.test_settings", DJANGO_LOAD_DOTENV="false",
                  PQS_TEST_DB_PORT="28461", PQS_TEST_REDIS="0", E2EE_AUTHORITY_FILE=str(counter))

import django
django.setup()
from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.core.wsgi import get_wsgi_application
from django.db import connection
from delivery.models import Entry, Group, Device, Claim, KeyPackage
from messaging.models import Conversation, Message


class Quiet(WSGIRequestHandler):
    def log_message(self, *args):
        pass


def start():
    cfg = settings.DATABASES["default"]
    assert cfg["HOST"] == "127.0.0.1" and cfg["PORT"] == "28461" and cfg["USER"] == "pqs02"
    name = "synthetic04b_" + uuid.uuid4().hex
    with psycopg.connect(host=cfg["HOST"], port=cfg["PORT"], dbname="postgres",
                         user=cfg["USER"], password=cfg["PASSWORD"], autocommit=True) as control:
        path = control.execute("show data_directory").fetchone()[0]
        if Path(path).resolve() != (root / ".pqs-test" / "pg04a").resolve():
            raise RuntimeError("Unexpected cluster")
        control.execute("CREATE DATABASE " + name)
    connection.settings_dict["NAME"] = name
    with connection.cursor() as cursor:
        cursor.execute("select current_database(), current_setting('data_directory')")
        actual, directory = cursor.fetchone()
        if actual != name or Path(directory).resolve() != Path(path).resolve():
            raise RuntimeError("Unexpected database")
    call_command("migrate", verbosity=0, interactive=False)
    call_command("delivery_authority", "initialize", expected=1)
    password = secrets.token_urlsafe(32)
    users = [get_user_model().objects.create_user(username=u, password=password) for u in ("hp", "second")]
    conversation = Conversation.objects.create(member_one=users[0], member_two=users[1])
    server = make_server("127.0.0.1", 0, get_wsgi_application(), handler_class=Quiet)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    # Private parent pipe. Never log credentials or save them with evidence.
    print(json.dumps(dict(password=password, port=server.server_port, cid=conversation.pk, state=str(state))), flush=True)
    try:
        for line in sys.stdin:
            cmd = json.loads(line)
            if cmd == "stop":
                break
            if cmd == "quarantine":
                counter.write_text("2")
                print("true", flush=True)
                continue
            rows = list(Entry.objects.order_by("sequence"))
            messages = [row for row in rows if row.kind == "message"]
            encoded = json.dumps([row.payload for row in rows]).encode()
            frames = [base64.b64decode(row.payload["ciphertext"]) for row in messages]
            clear = any(value.encode() in blob for blob in [encoded, *frames] for value in cmd)
            print(json.dumps(dict(plaintext=clear, messages=len(messages),
                                  events=sum(row.state == "published" for row in rows),
                                  aborted=sum(row.state == "aborted" for row in rows),
                                  prepared=sum(row.state == "prepared" for row in rows),
                                  only_ciphertext=all(set(row.payload) == {"ciphertext"} for row in messages),
                                  legacy=Message.objects.count(), groups=Group.objects.count(),
                                  claims=Claim.objects.count(), devices=Device.objects.count(),
                                  published=KeyPackage.objects.count(), hp=users[0].username,
                                  ack=[Group.objects.get().initiator_ack, Group.objects.get().peer_ack])), flush=True)
    finally:
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    start()
