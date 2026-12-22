"""Check installed Python runtime and manifest/lock consistency, without network."""
import importlib.metadata as metadata
import json
from pathlib import Path
import re
from packaging.requirements import Requirement
from packaging.utils import canonicalize_name

ROOT = Path(__file__).resolve().parents[1]

def main():
    lock = (ROOT / "backend/requirements.txt").read_text(encoding="utf-8")
    active = {}
    for block in re.split(r"(?m)(?=^[A-Za-z0-9][A-Za-z0-9_.-]*==)", lock):
        if not re.match(r"[A-Za-z0-9][A-Za-z0-9_.-]*==", block):
            continue
        requirement = Requirement(block.splitlines()[0].rstrip(" \\"))
        assert re.search(r"--hash=sha256:[a-f0-9]{64}", block), requirement.name
        if requirement.marker is None or requirement.marker.evaluate():
            name = canonicalize_name(requirement.name)
            version = metadata.version(requirement.name)
            assert requirement.specifier.contains(version), f"Installed version differs: {name}"
            active[name] = version
    assert active, "Empty active Python lock"
    for line in (ROOT / "backend/requirements.in").read_text().splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        requirement = Requirement(line)
        if requirement.marker is None or requirement.marker.evaluate():
            assert requirement.specifier.contains(active[canonicalize_name(requirement.name)]), requirement.name
    manifest = json.loads((ROOT / "frontend/package.json").read_text())
    npm_lock = json.loads((ROOT / "frontend/package-lock.json").read_text())
    assert npm_lock["lockfileVersion"] == 3
    for section in ("dependencies", "devDependencies"):
        assert manifest.get(section, {}) == npm_lock["packages"][""].get(section, {}), section
    for path, value in npm_lock["packages"].items():
        if path:
            assert value.get("integrity", "").startswith("sha512-"), path
            assert value.get("resolved", "").startswith("https://registry.npmjs.org/"), path
    print(f"Lockfiles PASS: {len(active)} exact installed Python versions; npm manifest and integrity consistent")

if __name__ == "__main__":
    main()
