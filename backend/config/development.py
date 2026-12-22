"""Persistent, local-only signing key when development has no configured key."""
import os
import secrets

from django.core.exceptions import ImproperlyConfigured


def development_secret(path):
    # Exclusive creation also handles two concurrent development processes.
    try:
        with open(path, "x", encoding="ascii", opener=lambda p, f: os.open(p, f, 0o600)) as target:
            target.write(secrets.token_urlsafe(64))
    except FileExistsError:
        pass
    key = path.read_text(encoding="ascii").strip()
    if len(key) < 50:
        raise ImproperlyConfigured("Local development key is invalid; restore it instead of silently rotating it.")
    return key
