"""Validated deployment settings. No trust in forwarded request headers."""
import ipaddress
import json
from urllib.parse import urlsplit

from django.core.exceptions import ImproperlyConfigured


def fail(message):
    raise ImproperlyConfigured(message)


def values(env, name):
    return [part.strip() for part in env.get(name, "").split(",") if part.strip()]


def loopback(host):
    if not host:
        return False
    host = host.lower().rstrip(".")
    if host == "localhost" or host.endswith(".localhost"):
        return True
    try:
        return ipaddress.ip_address(host.strip("[]")).is_loopback
    except ValueError:
        return False


def secure_origin(value):
    try:
        parsed = urlsplit(value)
        _ = parsed.port
        return (parsed.scheme == "https" and parsed.hostname and
                not loopback(parsed.hostname) and "*" not in value and
                not parsed.username and not parsed.password and
                not parsed.path and not parsed.query and not parsed.fragment)
    except ValueError:
        return False


def deployment_settings(env):
    mode = env.get("DJANGO_ENV", "production")
    if mode not in {"development", "production"}:
        fail("DJANGO_ENV must be development or production")
    production = mode == "production"
    debug = env.get("DJANGO_DEBUG", str(not production)).lower() in {"true", "1", "yes"}
    if production and debug:
        fail("DEBUG is forbidden in production")
    key = env.get("DJANGO_SECRET_KEY", "")
    def valid_key(value):
        return isinstance(value, str) and len(value) >= 50 and len(set(value)) >= 5 and not value.startswith("django-insecure-")
    if production and not valid_key(key):
        fail("Production requires a strong DJANGO_SECRET_KEY (at least 50 characters)")
    try:
        fallbacks = json.loads(env.get("DJANGO_SECRET_KEY_FALLBACKS", "[]"))
    except (TypeError, ValueError):
        fail("DJANGO_SECRET_KEY_FALLBACKS must be a JSON array")
    if not isinstance(fallbacks, list) or len(fallbacks) > 2 or any(not valid_key(k) for k in fallbacks):
        fail("At most two strong fallback keys are allowed")
    if key in fallbacks or len(set(fallbacks)) != len(fallbacks):
        fail("Signing keys must be distinct")
    hosts = values(env, "DJANGO_ALLOWED_HOSTS")
    if production:
        if not hosts or any("*" in h or h.startswith(".") or loopback(h) or
                            any(c in h for c in "/:@ ") for h in hosts):
            fail("Production requires explicit non-local ALLOWED_HOSTS")
    elif not hosts:
        hosts = ["localhost", "127.0.0.1", "[::1]"]
    origins = {}
    for name in ("CORS_ALLOWED_ORIGINS", "CSRF_TRUSTED_ORIGINS"):
        entries = values(env, name)
        if production:
            if not entries or any(not secure_origin(v) for v in entries):
                fail("Production origins must be explicit non-local HTTPS origins")
        else:
            entries = list(dict.fromkeys(["http://localhost:3000", "http://127.0.0.1:3000", *entries]))
        origins[name] = entries
    if production and not set(origins["CORS_ALLOWED_ORIGINS"]).issubset(origins["CSRF_TRUSTED_ORIGINS"]):
        fail("Credentialed frontend origins must also be CSRF trusted origins")
    cache_url, channel_url = env.get("REDIS_CACHE_URL"), env.get("REDIS_CHANNEL_URL")
    if bool(cache_url) != bool(channel_url) or (production and not cache_url):
        fail("Configure both Redis URLs; shared Redis is mandatory in production")
    for value in (cache_url, channel_url):
        if value:
            try:
                parsed = urlsplit(value)
                _ = parsed.port
                valid = parsed.scheme in {"redis", "rediss"} and bool(parsed.hostname) and not parsed.query and not parsed.fragment
                if production:
                    valid = valid and parsed.scheme == "rediss" and bool(parsed.password)
                if not valid:
                    fail("Redis requires a valid URL; production requires authenticated rediss without query overrides")
            except ValueError:
                fail("Invalid Redis endpoint")
    def redis_target(value):
        parsed = urlsplit(value)
        try:
            database = int(parsed.path.lstrip("/") or "0")
            if database < 0:
                raise ValueError
        except ValueError:
            fail("Redis database must be a nonnegative integer")
        return parsed.hostname.lower(), parsed.port or 6379, database
    if cache_url and redis_target(cache_url) == redis_target(channel_url):
        fail("Use distinct Redis databases or endpoints for cache and Channels")
    db_host = env.get("DB_HOST", "127.0.0.1")
    sslmode = env.get("DB_SSLMODE", "verify-full" if production else "prefer")
    if sslmode not in {"disable", "prefer", "require", "verify-ca", "verify-full"}:
        fail("Invalid DB_SSLMODE")
    if production and not loopback(db_host) and sslmode != "verify-full":
        fail("Remote production PostgreSQL requires sslmode=verify-full")
    if production and sslmode != "verify-full" and sslmode != "disable":
        fail("Local PostgreSQL requires verify-full or explicit loopback-only disable")
    db_options = {"sslmode": sslmode, "connect_timeout": 5}
    if sslmode in {"verify-ca", "verify-full"}:
        if not env.get("DB_SSLROOTCERT"):
            fail("Certificate verification requires DB_SSLROOTCERT")
        db_options["sslrootcert"] = env["DB_SSLROOTCERT"]
    try:
        hsts_seconds = int(env.get("DJANGO_HSTS_SECONDS", "3600" if production else "0"))
    except ValueError:
        fail("Invalid HSTS duration")
    include_subdomains = env.get("DJANGO_HSTS_INCLUDE_SUBDOMAINS", "false").lower() == "true"
    preload = env.get("DJANGO_HSTS_PRELOAD", "false").lower() == "true"
    if hsts_seconds < 0 or (production and hsts_seconds == 0):
        fail("Production HSTS must have a positive duration")
    if preload and (hsts_seconds < 31536000 or not include_subdomains):
        fail("HSTS preload requires a year and HTTPS for all subdomains")
    result = {
        "DEBUG": debug, "SECRET_KEY": key, "SECRET_KEY_FALLBACKS": fallbacks,
        "ALLOWED_HOSTS": hosts, **origins,
        "SECURE_SSL_REDIRECT": production,
        "SECURE_HSTS_SECONDS": hsts_seconds,
        "SECURE_HSTS_INCLUDE_SUBDOMAINS": include_subdomains,
        "SECURE_HSTS_PRELOAD": preload,
        "SECURE_PROXY_SSL_HEADER": None,
        "USE_X_FORWARDED_HOST": False,
        "SESSION_COOKIE_SECURE": production,
        "CSRF_COOKIE_SECURE": production,
        "DATABASE_OPTIONS": db_options,
    }
    if cache_url:
        cache_options = {"socket_connect_timeout": 3, "socket_timeout": 3}
        if cache_url.startswith("rediss:"):
            cache_options.update(ssl_cert_reqs="required", ssl_check_hostname=True)
        # Channels blocks in BZPOPMIN for up to 5s even on a healthy idle connection.
        # Keep connection/cache bounds short, but let the blocking read finish.
        channel_host = {"address": channel_url, "socket_connect_timeout": 3, "socket_timeout": 10}
        if channel_url.startswith("rediss:"):
            channel_host.update(ssl_cert_reqs="required", ssl_check_hostname=True)
        if env.get("REDIS_SSL_CA_CERTS"):
            cache_options["ssl_ca_certs"] = env["REDIS_SSL_CA_CERTS"]
            channel_host["ssl_ca_certs"] = env["REDIS_SSL_CA_CERTS"]
        result["CACHES"] = {"default": {
            "BACKEND": "django.core.cache.backends.redis.RedisCache",
            "LOCATION": cache_url, "KEY_PREFIX": "devchat",
            "OPTIONS": cache_options,
        }}
        result["CHANNEL_LAYERS"] = {"default": {
            "BACKEND": "channels_redis.core.RedisChannelLayer",
            "CONFIG": {"hosts": [channel_host], "prefix": "devchat", "capacity": 100, "expiry": 60},
        }}
    return result
