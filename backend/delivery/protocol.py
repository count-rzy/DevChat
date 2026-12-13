"""Strict v1 envelopes. MLS validation and identity checks remain with CoreCrypto."""
import base64
import hashlib
import json
import re
from uuid import UUID

from .guards import MAX_INT, require

ACCOUNT = {
    "context": "", "enroll": "password op previous replace token",
    "revoke": "password generation", "publish": "op package expires", "pool": "",
}
CONVERSATION = {
    "directory": "", "initialize": "initiator peer", "claim": "op",
    "prepare": "op base payload", "activate": "op digest", "abort": "op base digest",
    "reservation": "op", "message": "op base payload", "message-status": "op",
    "events": "after", "ack": "through",
}


def integer(value, minimum=0):
    require(type(value) is int and minimum <= value <= MAX_INT)
    return value


def uuid_value(value):
    require(isinstance(value, str) and len(value) == 36)
    parsed = UUID(value)
    require(str(parsed) == value and parsed.version == 4)
    return parsed


def token_hash(value):
    require(isinstance(value, str) and re.fullmatch("[0-9a-f]{64}", value), "device_required", 403)
    return hashlib.sha256(value.encode("ascii")).hexdigest()


def unique_pairs(pairs):
    obj = dict(pairs)
    require(len(obj) == len(pairs))
    return obj


def parse(request, action, conversation):
    fields = (CONVERSATION if conversation else ACCOUNT).get(action)
    require(fields is not None, "not_found", 404)
    require(request.content_type == "application/json", "json_required", 415)
    require(len(request.body) <= 400000, "too_large", 413)
    data = json.loads(request.body.decode("utf8"), object_pairs_hook=unique_pairs)
    names = set(fields.split())
    if action != "context":
        names.add("authority")
    if conversation and action not in ("directory", "initialize"):
        names.add("group")
    require(isinstance(data, dict) and set(data) == names)
    for name in names & {"authority", "generation", "expires", "through", "after", "base", "previous"}:
        integer(data[name])
    for name in names & {"op", "group", "initiator", "peer"}:
        data[name] = uuid_value(data[name])
    if "replace" in names:
        require(type(data["replace"]) is bool)
    if "password" in names:
        require(isinstance(data["password"], str) and 1 <= len(data["password"]) <= 1024)
        data["password"].encode("utf8")
    if "digest" in names and not (action == "abort" and data["digest"] is None):
        require(isinstance(data["digest"], str) and re.fullmatch("[0-9a-f]{64}", data["digest"]))
    return data


def binary(value):
    require(isinstance(value, str) and 0 < len(value) <= 100000)
    raw = base64.b64decode(value, validate=True)
    require(raw and base64.b64encode(raw).decode("ascii") == value)
    return raw


def payload_digest(kind, group_id, base, payload):
    require(isinstance(payload, dict))
    if kind == "message":
        require(set(payload) == {"ciphertext"})
        frame = binary(payload["ciphertext"])
        require(frame.startswith(b"\x00\x01\x00\x02"))
        content_type = 1
    else:
        require(set(payload) == {"commit", "info", "welcome", "encryptedMessage"})
        require(payload["encryptedMessage"] is None)
        require((payload["welcome"] is not None) == (base == 0))
        if base == 0:
            binary(payload["welcome"])
        info = binary(payload["info"])
        require(len(info) > 4 and info.startswith(b"\x00\x01\x00\x04"))
        frame = binary(payload["commit"])
        require(frame.startswith((b"\x00\x01\x00\x01", b"\x00\x01\x00\x02")))
        content_type = 3
    # MLSMessage v1, short vector containing the canonical ASCII conversation UUID.
    prefix = b"\x24" + str(group_id).encode("ascii") + base.to_bytes(8, "big")
    require(frame[4:].startswith(prefix) and len(frame) > 5 + len(prefix))
    if frame[3] == 2:
        require(frame[4 + len(prefix)] == content_type)
    canonical = json.dumps(payload, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(canonical.encode("ascii")).hexdigest()
