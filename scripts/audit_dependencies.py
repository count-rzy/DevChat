"""Audit exact npm/Python lock versions through OSV and PyPI. Fails closed."""
import concurrent.futures
import json
from pathlib import Path
import re
import sys
import urllib.request

ROOT = Path(__file__).resolve().parents[1]


def request(url, data=None):
    body = json.dumps(data).encode() if data is not None else None
    req = urllib.request.Request(url, data=body, headers={"Content-Type":"application/json", "User-Agent":"DevChat-PQS02-audit"})
    with urllib.request.urlopen(req, timeout=30) as response:
        return json.load(response)


def python_entries():
    entries = []
    text = (ROOT / "backend/requirements.txt").read_text()
    for block in re.split(r"(?m)(?=^[a-zA-Z0-9][a-zA-Z0-9_.-]*==)", text):
        match = re.match(r"([a-zA-Z0-9_.-]+)==([0-9][a-zA-Z0-9.+-]*)", block)
        if match:
            name, version = match.groups()
            hashes = re.findall(r"--hash=sha256:([a-f0-9]{64})", block)
            if not hashes:
                raise ValueError("Missing lock hashes: " + name)
            entries.append((name, version, hashes))
    if not entries:
        raise ValueError("Empty Python lock")
    return entries


def audit_pypi(entry):
    name, version, hashes = entry
    metadata = request(f"https://pypi.org/pypi/{name}/{version}/json")
    upstream = {f["digests"]["sha256"] for f in metadata["urls"]}
    if not set(hashes).issubset(upstream):
        raise ValueError("Hash absent from PyPI metadata: " + name)
    return {"name":name, "version":version, "vulnerabilities":metadata.get("vulnerabilities", [])}


def main():
    entries = python_entries()
    queries = [{"package":{"name":n,"ecosystem":"PyPI"},"version":v} for n,v,_ in entries]
    packages = json.loads((ROOT / "frontend/package-lock.json").read_text())["packages"]
    unique = set()
    for path, value in packages.items():
        if not path:
            continue
        name = value.get("name") or path.rsplit("node_modules/", 1)[-1]
        unique.add((name, value["version"]))
        if not value.get("integrity", "").startswith("sha512-"):
            raise ValueError("Missing SHA-512 npm integrity: " + name)
    queries += [{"package":{"name":n,"ecosystem":"npm"},"version":v} for n,v in sorted(unique)]
    findings = []
    for offset in range(0, len(queries), 100):
        batch = queries[offset:offset+100]
        response = request("https://api.osv.dev/v1/querybatch", {"queries":batch})
        if len(response.get("results", [])) != len(batch):
            raise ValueError("Incomplete OSV response")
        for query, result in zip(batch, response["results"]):
            if result.get("next_page_token"):
                raise ValueError("OSV response requires pagination; audit is incomplete")
            if result.get("vulns"):
                findings.append({**query, "vulnerabilities":result["vulns"]})
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        pypi = list(pool.map(audit_pypi, entries))
    report = {"python_entries":len(entries), "npm_versions":len(unique), "osv_findings":findings,
              "pypi_findings":[p for p in pypi if p["vulnerabilities"]], "pypi_hashes_verified":True}
    print(json.dumps(report, indent=2))
    return 1 if findings or report["pypi_findings"] else 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as error:
        print("BLOCKED dependency audit:", type(error).__name__, str(error), file=sys.stderr)
        raise SystemExit(2)
