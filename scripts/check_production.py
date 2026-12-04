"""Run Django deployment checks with synthetic values; no service connections."""
import os
from pathlib import Path
import subprocess
import sys

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / "backend"))
from core.tests_security import production_env

env = os.environ.copy()
for name in list(env):
    if name.startswith(("DJANGO_", "DB_", "REDIS_", "CORS_", "CSRF_")):
        del env[name]
env.update(production_env())
env.update(DJANGO_LOAD_DOTENV="false", DJANGO_HSTS_SECONDS="31536000",
           DJANGO_HSTS_INCLUDE_SUBDOMAINS="true", DJANGO_HSTS_PRELOAD="true")
raise SystemExit(subprocess.call([sys.executable, "-B", str(root / "backend/manage.py"),
    "check", "--deploy", "--fail-level", "WARNING", "--settings=config.settings"], env=env))
