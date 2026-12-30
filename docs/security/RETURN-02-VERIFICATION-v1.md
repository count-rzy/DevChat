# RETURN-02 — Dependency security verification, v1

**Date:** 2026-12-30 UTC. **Disposition:** review candidate; production **NO-GO**
while Pillow and existing operational/E2EE release gates remain open.
This report records reproducible checks, not security certification.

**RU:** Проверены зависимости и автоматизация; пакет подготовлен для review.
Pillow остаётся blocker для deployment. Это не сертификация, разрешение на
merge, release, deployment или работу с реальными данными.

## Source and isolation

- Fetched `origin/dev`: `6da002c19ed9d176b02a2a21b271305972a4cd6b`, unchanged
  since RETURN-01. `main`: `10784adaee0cb9d655b7281959f4e9f9e2c15c54`.
- Worktree: `C:/Users/HP/Desktop/DevChat/return-02`, branch
  `feature/return-02-security`, created from that exact dev SHA. RETURN-01's
  local baseline/roadmap were read; their uncommitted files were not imported.
- Draft #13 remains `fc8152231d85f4b9b602f5f76713461c224b9421`, unmerged.
  Its source was tested separately from an exact Git archive; no protocol/runtime
  edits, E2EE enablement or experimental code inclusion in this branch.
- A private preservation receipt covers HEAD/status/diff hashes of 11 other
  registered worktrees. No unrelated worktree was edited. No `.env`, real
  credentials, media or real user messages were used for tests or publication.
- New PostgreSQL 18 cluster: `.pqs-test/return-02/pgdata`, `127.0.0.1:29432`.
  `SHOW data_directory` confirmed this exact path before synthetic setup.
  New Redis 8.0.5 instance: loopback 56379, database 14/15 for cache/channels,
  private config/log/pid in RETURN-02, no persistence. Existing portable binary
  and libraries were read-only inputs; other Redis services/data were not used.
- Disposable DBs only: `pqs02_synthetic`, Django's test DB and `mob01_return02`.
  Migrations executed only on these synthetic databases. User databases were
  neither connected nor migrated. Private artifacts stay under ignored `.pqs-test/`.

## Exact dependency delta

Complete lock paths, SRI and before/after versions:
[machine-readable delta](return-02-dependency-delta.json).

| Component | Before | After | Reason |
|---|---|---|---|
| next | 16.5.0 | **16.5.3** | Stable release beyond December security floor 16.5.2 |
| eslint-config-next | 16.5.0 | **16.5.3** | Matching integration |
| @next/env, @next/eslint-plugin-next, eight @next/swc platform packages | 16.5.0 | **16.5.3** | Required matching closure |
| nested minimatch | 11.0.10 | **11.0.31** | Compatible patched transitive version |
| @isaacs/nonrecursive-glob-match | 1.1.0 | **1.1.14** | minimatch closure |
| nested brace-expansion | 5.1.2 | **5.1.6** | minimatch closure |
| root/shared minimatch | 3.1.5 | **3.1.5** | Unaffected by the identified 11.x advisory |
| React / react-dom / Glisse | 19.3.0 / 19.3.0 / 1.0.1 | **unchanged** | UI/runtime preservation |
| Pillow / Django / sqlparse | 13.0.0 / 5.2.20 / 0.6.1 | **unchanged** | No patched Pillow release; existing Python fixes preserved |
| Python manifests and hash lock | existing pins/hashes | **byte-identical** | No Python dependency change or hash regeneration |

Exactly **15 npm lock paths** change version. No new direct dependency, override,
React upgrade, UI redesign or architecture change. A resolver-proposed fastq
update was excluded; final clean install and complete `npm ls` passed.

Reproduction from base: `npm install --prefix frontend --package-lock-only
--ignore-scripts --no-audit --no-fund --save-exact next@16.5.3
eslint-config-next@16.5.3`, then compatible `npm update ... minimatch`.
Review the resulting closure rather than assuming future registry resolution is
identical. The committed exact lock is the reproducible installation input:
`npm ci --prefix frontend --ignore-scripts --no-audit --no-fund`.

Installed minimatch paths:

- `eslint-config-next → typescript-eslint@8.74.0 →
  @typescript-eslint/typescript-estree@8.74.0 → minimatch@11.0.31`;
  physical path `node_modules/@typescript-eslint/typescript-estree/node_modules/minimatch`.
  Parent accepts `^11.0.1`; no override needed.
- `eslint@9.39.5`, its config/eslintrc tooling, and import/react/jsx-a11y plugins
  share `node_modules/minimatch@3.1.5`. All paths were inspected with `npm ls ... --all`.

## Advisory register

### Next vendor release

Reviewed the [official December security release](https://nextjs.org/blog/december-2026-security-release)
and [stable v16.5.3 release](https://github.com/vercel/next.js/releases/tag/v16.5.3).
The vendor fixes ship in 16.5.2; installed 16.5.3 includes that patch baseline.
No application exploit was attempted or claimed. The following vendor IDs are
addressed by the version upgrade; feature-specific preconditions still matter.

| Vendor ID | Area | Disposition |
|---|---|---|
| [GHSA-4f2j-f7g9-g3gf](https://github.com/vercel/next.js/security/advisories/GHSA-4f2j-f7g9-g3gf) | Server Action redirect credentials | Patched version adopted |
| [GHSA-rq6j-fh97-5944](https://github.com/vercel/next.js/security/advisories/GHSA-rq6j-fh97-5944) | Unsafe distDir | Patched version adopted |
| [GHSA-88fg-wmqf-r2vf](https://github.com/vercel/next.js/security/advisories/GHSA-88fg-wmqf-r2vf) | Streaming HEAD allocation | Patched version adopted |
| [GHSA-8887-pcm3-cj28](https://github.com/vercel/next.js/security/advisories/GHSA-8887-pcm3-cj28) | TIFF optimization | Patched version adopted |
| [GHSA-7v27-pfr2-q832](https://github.com/vercel/next.js/security/advisories/GHSA-7v27-pfr2-q832) | PNG optimization | Patched version adopted |
| [GHSA-v7pf-f7p7-pj9g](https://github.com/vercel/next.js/security/advisories/GHSA-v7pf-f7p7-pj9g) | Cross-origin prefetch | Patched version adopted |
| [GHSA-v3w4-h9c5-whmh](https://github.com/vercel/next.js/security/advisories/GHSA-v3w4-h9c5-whmh) | Duplicate-query proxy authorization | Patched version adopted |
| [GHSA-ccxq-p9j9-rxm5](https://github.com/vercel/next.js/security/advisories/GHSA-ccxq-p9j9-rxm5) | Build-time font fetching | Patched version adopted |

Default distDir was observed; backend authorization remains in Django. Image,
Link and Google font facilities exist. A successful version upgrade is not proof
that each vulnerability was previously reachable. The installed Next documentation
for upgrading/fonts was consulted; no application source changes were required.

### minimatch

[GHSA-p9q2-3w37-w9wr / CVE-2026-162207](https://github.com/advisories/GHSA-p9q2-3w37-w9wr):
affected `>=11.0.0 <11.0.25`; fixed from 11.0.25. Nested 11.0.10 was a dev-tool
CPU-denial risk. Compatible 11.0.31 adopted, shared 3.1.5 retained. Final npm and
OSV scans report no remaining minimatch finding. **RESOLVED for this lock.**

### Pillow — unresolved deployment blocker

[GHSA-rr9w-vmjp-9cg9 / CVE-2026-137940](https://github.com/python-pillow/Pillow/security/advisories/GHSA-rr9w-vmjp-9cg9)
still lists affected `<=13.0.0`, no patched version. Official
[PyPI metadata](https://pypi.org/pypi/pillow/json) still reports latest 13.0.0.

The reported ImageMath integer divide/modulo crash needs the affected arithmetic
on untrusted mode-I data. Inspected avatar code uses JPEG/PNG/WebP decode,
5 MiB/20M-pixel/single-frame limits, conversion/thumbnail and WebP output; it
does not call ImageMath and rejects TIFF. This limits known application
reachability; it does not clear the affected package or native decoder surface.
Existing upload/access tests passed. No crash PoC was run.

**OPEN / BLOCKER:** preserve upstream monitoring, content restrictions and
deployment prohibition; adopt an official compatible fix when available and rerun
hash install/upload/security tests. No advisory suppression, downgrade, custom
patch, exception or owner risk acceptance was introduced. Audit remains red.

**RU:** Исправленного Pillow нет. Текущий avatar-путь не использует ImageMath,
но пакет остаётся затронутым. Advisory не подавлен; deployment запрещён.

## Verification and CI changes

- Main backend job now runs discovery from `backend/`, with no restricted app
  list. Experimental packages are included when present; current dev includes no delivery app.
- Separate `Experimental delivery verification` workflow runs only for same-repo
  Draft #13 or this RETURN-02 feature PR. RETURN-02 checks out fixed
  `fc8152231d85f4b9b602f5f76713461c224b9421`; a future #13 event uses its actual head.
  Required delivery test files and exact checkout SHA are asserted, then
  `delivery accounts messaging core` run explicitly with isolated PG/Redis.
  No experimental source is merged into dev. This is backend verification, not
  real-SDK browser or E2EE release acceptance. Its old dependency lock is not certified.
- Both workflows use read-only permissions, pinned Actions and no persisted Git
  credentials or deployment secrets. Frontend, backend and advisory jobs remain independent.
  Python/OSV audit executes even after npm-audit failure; neither finding is hidden.
- `scripts/check_vendor_advisories.py` guards the dated known Next scanner blind
  spot, matching exact integration versions and every nested affected minimatch.
  New release lines/prereleases require explicit review. Six negative/positive
  regression tests cover vulnerable Next, nested minimatch and stale resolved pins.
  This small snapshot is **not a complete vulnerability database** or audit substitute.

## Test results and commands

`PY` below is the new `.pqs-test/return-02/venv/Scripts/python.exe` (Python 3.14.5).
Backend test configuration explicitly disables dotenv; `PQS_TEST_DB_PORT=29432`,
`PQS_TEST_REDIS=1`. Commands used no real credentials.

| Check / command | Status | Actual result / limitation |
|---|---|---|
| `uv pip install --require-hashes --only-binary=:all: -r backend/requirements.txt` with isolated Python | PASS | 34 active installed packages; Python lock unchanged |
| `uv pip check --python <isolated-python>` | PASS | No incompatibility |
| `PY -B scripts/check_lockfiles.py` | PASS | 34 exact active pins; npm manifest/SRI consistent |
| `PY -B scripts/check_production.py` | PASS | Synthetic deployment settings; no real TLS topology validation |
| `PY -B backend/manage.py check --settings=config.test_settings` | PASS | No issues |
| `PY -B backend/manage.py makemigrations --check --dry-run --settings=config.test_settings` | PASS | No schema drift with working synthetic PG connection |
| From backend: `PY -B manage.py test --settings=config.test_settings --noinput` | PASS | **80/80**, 183.337s, actual isolated Redis; auth/invites/session/CSRF/WS/member/message/history tests |
| `npm ci --prefix frontend --ignore-scripts --no-audit --no-fund` | PASS | Clean final lock installation |
| `npm ls --prefix frontend --all` | PASS | No dependency conflicts |
| `npm test --prefix frontend` | PASS | **15/15**, including translation key coverage EN/RU, history reconciliation and read state |
| `npm run lint --prefix frontend` | PASS | No lint findings |
| `npm run build --prefix frontend` | PASS | Next 16.5.3, default build and separate isolated browser-API build |
| Existing mobile browser core harness, Chromium-only private copy, `MOB_ONLY_CORE=1` | PASS | One real HTTP/WS core scenario on Chromium 151.0.7922.34: touch/actions, drafts/scroll/navigation, pagination, peer realtime, offline gap 61/no duplicates, resume, resized keyboard viewport; zero page errors |
| `PY -B scripts/check_vendor_advisories.py` | PASS | Dated independent vendor floor, not live audit |
| `PY -B -m unittest discover -s scripts/tests -v` | PASS | **6/6** guard regressions |
| `npm audit --prefix frontend --package-lock-only --audit-level=low --json` | PASS | Exit 0, **0 findings**, including dev dependencies |
| `PY -B scripts/audit_dependencies.py` | **FAIL** | Exit 1, **Pillow only** in OSV/PyPI; all PyPI lock hashes verified; 36 Python entries/407 npm versions scanned |
| `actionlint` 1.7.12, both workflows | PASS | Syntax and expression validation |
| First-party staged `git diff --cached --check` | PASS | Application/config/docs/script paths only |
| Full staged `git diff --cached --check` | FAIL | Only exact upstream license texts: trailing whitespace/blank EOF and one RST underline flagged as a conflict marker; retained byte-for-byte and checked against archive hashes |
| PR #13 exact-source hash install / checks / suite | PASS | **101/101**, 131.340s, explicit delivery + accounts/messaging/core with actual isolated Redis; check/drift pass; independent old lock, no runtime changes |
| Physical Android/iOS, Firefox/WebKit full matrix, manual human EN/RU review | NOT RUN | Outside this dependency sprint's local device scope; headless Chromium is not physical-device acceptance |
| Production deployment/TLS, real-data migration/restore, independent security audit, E2EE browser/protocol acceptance | NOT RUN | Not authorized; existing release gates remain |

Browser tests used only ports 29434/29435 and synthetic `mob01_return02`, with
the frontend built for that exact API. Existing user services on 3000/8000 were
not targeted. The private harness retained the existing core assertions and
limited engines to installed Chromium; it is not the full historical matrix.
Browser-created application process trees were stopped after the run.

The observed PR #13 total is **21 delivery + 40 accounts + 33 messaging + 7 core**
unittest cases. The 21 delivery cases include remediation. Do not substitute the
older reported 41 delivery checks for the actual discovered case count or equate
scenario assertions with unittest cases.

## Licensing and preservation

Updated `THIRD_PARTY_NOTICES.md` and `lic-01-components.json` for all 15 changed
npm versions, verifying official tarball SRI before reading notices, including
all eight SWC platforms and 131 notice paths inside Next. Existing license files
were retained; newly encountered texts are stored by content hash. This does not
clear architecture-specific binary/container Corresponding Source obligations.

Also corrected stale Django 5.2.18/sqlparse 0.6.0 notice references to exact
**already locked** 5.2.20/0.6.1 archives, without dependency changes. Both sdist
and universal wheel hashes/notices were verified. Python lock hashes were not regenerated.
AGPL ownership/trademark/source policies and original artwork were preserved.

No backend models, migrations, application auth/crypto logic, frontend UI source,
React/Glisse version, user data or unrelated worktree content changed.

Final local verification: preservation receipts for all 11 other worktrees match;
scope/strict UTF-8/private-key-token pattern scans and local Markdown links pass
for the 32 implementation publish files; inventory and staged notice blob hashes pass.
First-party whitespace checks pass. Full staged diff-check reports only the
unmodified upstream notice formatting described above; no check was disabled
and no third-party notice was silently rewritten to obtain a green result.
Windows checkout CRLF is accounted for when validating existing Git text notices.
Dedicated service shutdown is recorded in the [publication receipt](RETURN-02-CI-RECEIPT.md).

## Publication and remaining gates

Publication is explicitly authorized by RETURN-02, overriding the standing
no-publication default for this isolated feature branch only. Keep the PR Draft.
No merge into dev/main, release, deployment or #13 enablement is authorized.

Implementation **9cec067c9c742cc5d80eef8bd0de30fb38f6d4cf** is published in
[Draft PR #17](https://github.com/count-rzy/DevChat/pull/17). Remote CI completed:
five jobs PASS, advisory job FAIL for Pillow only. Exact workflow/job links,
source distinction and subsequent documentation-only HEAD handling are in the
[CI receipt](RETURN-02-CI-RECEIPT.md) and PR evidence table. No future SHA is
called green. The advisory failure is not permission to suppress it.

Next owner decision: review dependency/CI changes and the remaining Pillow blocker.
E2EE readiness F02/F04, recovery, source/device/independent-review gates from
RETURN-01 remain unresolved. This sprint does not authorize the next E2EE stage.
