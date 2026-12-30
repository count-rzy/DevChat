# E2EE-05R — Functional verification matrix

Sources, recovery contract and review gates: [E2EE-05R-RECOVERY](E2EE-05R-RECOVERY.md).
Statuses describe this run only: PASS, FAIL, BLOCKED and NOT RUN are distinct.
Private evidence is under ignored `.pqs-test/`; do not publish browser profiles,
synthetic passwords, session tokens, raw databases or private logs.

Русский: результаты относятся только к этому запуску. Тестовые двойники SDK
не считаются проверкой реальной криптографии. Production NO-GO.

## Source identity

| Source | Exact SHA |
|---|---|
| Fetched dev | `6c698dc2419aeb1ce2b38bd5eecf7484df60d3cd` |
| Fetched experimental / PR #13 | `fc8152231d85f4b9b602f5f76713461c224b9421` |

The published E2EE-05R SHA is recorded in the Draft PR and its SHA-specific CI
checks after committing this report; this file cannot contain its own commit hash.

## Results

| Check | Status | Actual result / scope |
|---|---|---|
| Fetch + PR metadata | PASS | dev/experimental/PR HEADs verified; isolated feature/e2ee-05r created. |
| Frontend Node suite | PASS | 39/39, including the additional vault-denial test. |
| Vault-denial regression | PASS | 1/1; two denied opens, no context/enrollment request. |
| Lint | PASS | `npm run lint`; no disabled rules. |
| Production build | PASS | Next 16.5.0 Turbopack; route prerendering completed. First sandbox run failed to fetch Google Fonts; network-enabled retry passed without source/config changes. |
| Wire artifact preparation | PASS | `npm run wire:prepare`; pinned JS/WASM SHA-256 checks passed. |
| Backend system check | PASS | Synthetic `config.test_settings`, no issues. |
| Migration drift | PASS | `makemigrations --check --dry-run`, no changes detected. |
| Full backend including delivery | PASS | 101/101 in 325.599s, including 21 discovered delivery cases; PostgreSQL 18.4, Django 5.2.20; test DB destroyed. Expected negative-path WebSocket authorization/cleanup diagnostics occurred without test failures. |
| Real SDK Chrome/DS recovery | PASS | 34/34 assertions: 19 baseline + 15 regressions, Chrome 159.0.8154.113, real CoreCrypto 11.0.4 and Django DS; page errors 0, cleanup failures 0. |
| Python runtime/locks | PASS | 34 active exact Python pins, npm integrity/manifest consistent; `pip check` passed. |
| Production configuration checks | PASS | `scripts/check_production.py` passed. |
| npm audit | FAIL | Two moderate dependency entries: minimatch and semver; zero high/critical in npm's response. |
| OSV / PyPI audit | FAIL | 36 Python pins, 409 unique npm versions; six OSV affected package-version entries; PyPI reports Pillow and sqlparse; published Python lock hashes verified. |
| Other worktree preservation | PASS | All 13 other worktrees matched HEAD/status/binary diff/staged diff/modified and untracked file hashes. |
| Independent security / exact-artifact CS / physical devices | BLOCKED | Mandatory gates remain open. |
| Upstream complete Rust/WASM test suite | NOT RUN | Application-level documented API scenarios only. |
| Real SDK-expired KeyPackage lifecycle | NOT RUN | Existing backend lifecycle and frontend-double expiration cases pass; no new real-SDK expiry/claim-replacement claim is made. |

OSV affected entries: Pillow 13.0.0 (`GHSA-rr9w-vmjp-9cg9`), sqlparse 0.6.0
(`GHSA-xmww-55xg-h3vc`), js-yaml 4.3.2 (`GHSA-2xrw-5p2q-h55j`), minimatch
11.0.10 (`GHSA-2mvf-44v5-7m6v`, `GHSA-49wm-jrhm-7jr8`,
`GHSA-p9q2-3w37-w9wr`) and semver 6.3.1 / 7.8.5 (`GHSA-rfgr-cjwv-66j6`).
Different services report different coverage; npm success/failure is not a
substitute for OSV/PyPI. No advisory is suppressed. Broad dependency integration
is separate from these narrow recovery changes.

## Evidence boundaries

Local runtime: Python 3.14.5, Django 5.2.20, PostgreSQL 18.4 and Node 24.14.1.
The dedicated venv enables system site packages; all 34 active lock pins were
checked against the installed versions and `pip check` passed. This is not a
claim of a minimal hermetic Python environment. Tests use only new synthetic
databases and browser profiles; existing application settings/data are not loaded.

`frontend/tests/e2ee-remediation.test.mjs` uses a transactional SDK double:
unavailable database, invalid checkpoint, missing credential, transient network
failure and SDK-reported fingerprint/status/credential-type changes. It verifies
unchanged old pins, durable quarantine, and refusal of send/verify after reopening.
It also retains existing expired-publication/claim and interrupted-transfer tests.
This does not establish that every real SDK commit variant was exercised.

`frontend/tools/e2ee-chrome.mjs` uses actual unmodified CoreCrypto JS/WASM,
two persistent headless Chrome profiles, real Django DS and PostgreSQL. It covers
normal enrollment/verification/rotation, lost message and activation responses,
exact sealed-byte retry, offline recovery, cursor/receipt deduplication, encrypted
archive shape, legacy read-only behavior and external generation change. E2EE-05R
adds lost prepare response/restart, application reload, wrong-passphrase retry and
corrupt encrypted-history restarts. All passed in the final extended run. There
were five deliberately induced network resource errors (lost message/activate/
prepare responses, offline dispatch and dropped message request) and one protective
HTTP 503 after changing the external generation; no unhandled page exceptions.
The synthetic ledger had 5 published events, 1 aborted tombstone, 0 prepared rows,
3 ciphertext messages, 0 legacy messages, 2 devices, 1 group and ACKs [5, 5].
The payload/log checks found none of the three synthetic message strings in the
examined request bodies, server payloads or decoded ciphertext frames; this is
not a claim about all browser memory, logs, backups or device storage.

Changed-identity resume, expired consumed-claim replacement, new group incarnation,
lost-key recovery and keystore repair remain BLOCKED. Test-double identity-change
evidence is not a real Django-delivered changed-identity SDK commit.

## Reproduction commands

Use a new worktree and empty private test directory. Install Python 3.14,
PostgreSQL 18, Node 24, Chrome and a separate Playwright installation. Never point
the test profile at a user cluster. Provision a new cluster with `initdb` under
`<worktree>/.pqs-test/pg04a`, synthetic role `pqs02` and password
`pqs02-synthetic-only`, listening only on `127.0.0.1:28461`. Create only the
synthetic `pqs02_synthetic` database there. Verify `SHOW data_directory` matches
that exact path before running any migrations/tests. Keep the cluster running
through all checks, and stop only that owned cluster afterwards.

From the worktree root, using the isolated Python environment:

```powershell
.venv/Scripts/python.exe -m pip install --require-hashes -r backend/requirements.txt
$env:DJANGO_LOAD_DOTENV = 'false'
$env:PQS_TEST_DB_PORT = '28461'
.venv/Scripts/python.exe -B backend/manage.py check --settings=config.test_settings
.venv/Scripts/python.exe -B backend/manage.py makemigrations --check --dry-run --settings=config.test_settings
.venv/Scripts/python.exe -B backend/manage.py test accounts messaging core delivery --settings=config.test_settings --noinput
.venv/Scripts/python.exe -B scripts/check_lockfiles.py
.venv/Scripts/python.exe -B scripts/check_production.py
.venv/Scripts/python.exe -B scripts/audit_dependencies.py
```

From `frontend`:

```powershell
npm ci --ignore-scripts --no-audit --no-fund
npm run wire:prepare
npm test
npm run lint
npm run build
npm audit --json
$env:GATE_PYTHON = '<absolute path to this worktree>/.venv/Scripts/python.exe'
$env:PW_MODULE = '<absolute path to separate playwright-core/index.mjs>'
$env:NEXT_TELEMETRY_DISABLED = '1'
node tools/e2ee-chrome.mjs
```

The browser fixture creates a uniquely named synthetic database and applies
migrations there. Django's test runner creates/removes its separate test database.
No migrations to real data, schema changes, added runtime dependencies or lockfile
changes are part of this delta.

The first extended Chrome run passed 15 baseline checks and 7 regressions, then
failed an old fixture count assertion: the new lost-prepare scenario leaves an
aborted ledger tombstone in addition to five published events. The fixture now
reports published/aborted/prepared counts separately; the gate asserts exactly
five publications, one aborted entry, zero pending reservations and both ACKs at
five. This changes evidence accounting, not application or protocol behavior.
