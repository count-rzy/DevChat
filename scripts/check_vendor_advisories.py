"""Dated vendor guard for findings omitted by live scanners; not an audit substitute."""
import json
from pathlib import Path
import re


def stable_version(value):
    match = re.fullmatch(r"(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)", value or "")
    if not match:
        raise ValueError("A pinned stable version is required: " + str(value))
    return tuple(map(int, match.groups()))


def check_versions(packages):
    """Scope: approved Next 16.5 line and GHSA-p9q2-3w37-w9wr, 2026-12-30."""
    root = packages[""]
    next_version = root["dependencies"]["next"]
    version = stable_version(next_version)
    # December vendor advisories were absent from the observed npm/OSV reports.
    # A new release line requires a reviewed policy update, not an inferred pass.
    if version[:2] != (16, 5) or version[2] < 2:
        raise ValueError("Review required: Next must be on the patched stable 16.5 line (>=16.5.2)")
    if root["devDependencies"]["eslint-config-next"] != next_version:
        raise ValueError("Next and eslint-config-next must use matching exact versions")
    for name in ("next", "eslint-config-next", "@next/env", "@next/eslint-plugin-next"):
        if packages["node_modules/" + name]["version"] != next_version:
            raise ValueError("Resolved Next integration differs: " + name)
    for path, item in packages.items():
        name = item.get("name") or path.rsplit("node_modules/", 1)[-1]
        if path and name == "minimatch":
            value = stable_version(item["version"])
            if (11, 0, 0) <= value < (11, 0, 25):
                raise ValueError("GHSA-p9q2-3w37-w9wr: affected minimatch at " + path)


def main():
    root = Path(__file__).resolve().parents[1]
    lock = json.loads((root / "frontend/package-lock.json").read_text(encoding="utf-8"))
    check_versions(lock["packages"])
    print("Vendor snapshot PASS (2026-12-30): patched matching Next 16.5 and minimatch range; live audits still required")


if __name__ == "__main__":
    main()
