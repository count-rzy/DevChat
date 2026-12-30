# RETURN-03 — Reliability and recovery verification

**Scope:** ordinary messaging only; no E2EE, PR #13 edits, real-data migrations,
main changes, release or deployment. Physical acceptance is separate from browser
automation. **Production remains NO-GO.**

**RU:** Проверки и узкие исправления обычного чата. Реальная БД и PR #13 не
затрагиваются. Автоматизация desktop-движков не является приёмкой Android.

## Resume gate

The owner stopped the first run after implementation. Resumed work continues
the same branch and existing files: **12 actual modified/untracked publish files**
were inventoried (the request's “11” was a prior estimate), plus all private test
artifacts. Nothing was reset, stashed, cleaned or recreated. Remote dev/main/#13
were re-fetched and unchanged. All 12 other-worktree preservation receipts matched.
Only test-harness correctness and documentation changes were necessary on resume; no runtime source
was rewritten or replaced.

The full mobile matrix had completed **PASS** before the stop; the focused suite
had not produced its final receipt. The matrix is retained, and the unfinished
focused checks plus explicitly requested backend/unit/lint/build gates are resumed.
Completed checks are not attributed to a new run or physical device.

## Source and isolation

Verified fetched `origin/dev` was exactly the requested merge
`234ab2fb41fedda0fbd2776ff6c08bf324cf7503` (RETURN-02 PR #17).
Branch/worktree: `feature/return-03-reliability`,
`C:/Users/HP/Desktop/DevChat/return-03`. Remote main was
`10784adaee0cb9d655b7281959f4e9f9e2c15c54`; Draft #13 was
`fc8152231d85f4b9b602f5f76713461c224b9421`. No change to either is authorized.

Twelve other worktrees have private HEAD/status/diff-hash preservation receipts.
Original dirty files were preserved. Runtime manifests, dependency locks, license
inventory, E2EE code and existing workflows are unchanged by this sprint.

Test services are newly provisioned synthetic PostgreSQL 18 on loopback **29443**
and Redis 8.0.5 on **56379** (cache/channel DB14/15). `SHOW data_directory` and
Redis `CONFIG GET dir` identified directories strictly inside
`.pqs-test/return-03/` before use. Database names: `pqs02_synthetic`, its temporary
Django test DB, and `mob01_return03`. Dotenv is disabled throughout. Browser
servers use **29444 API / 29445 frontend**, not user services on 3000/8000.
Migrations were applied only to the newly created synthetic browser DB and
test-runner DB. No model/schema/migration file was changed.

## Architecture and guarantees retained

Messages are stored through authorized HTTP/CSRF APIs; authenticated/member-gated
WebSockets notify clients, and HTTP history reconciliation recovers gaps. Session
checks occur server-side before sensitive socket events and periodically while
idle. Existing peer-read filtering is in the consumer: own read events are not
echoed as peer receipts. That initial suspicion was not a confirmed product bug.

Drafts/history caches are memory-only and conversation-scoped. Reload, tab discard
or process death can lose drafts. There is no durable offline outbox, automatic
resend or application idempotency key. Losing a response after server acceptance
is an **unknown outcome**, not proof of rejection. Manual retry may duplicate;
inspect reconciled history first. A saved message is not a device-delivery receipt;
Read means the peer's recorded cursor, not proof of human comprehension.

The existing textarea stays disabled while its send is pending. Available
edit/reply actions can still change the intended composer context; those selections
must not be cleared by an earlier request. No parallel-send feature was added.

## Confirmed defects and focused fixes

| ID / severity | Reproduction before fix | Narrow change and regression |
|---|---|---|
| R03-01 HIGH availability | Healthy idle Redis-backed sockets disconnected: configured read timeout **3s**, Channels blocking receive **5s**. Both engines reproduced closures; new core test failed `3 > 5` | Channel read timeout **10s**; connection/cache timeouts stay **3s**, TLS CA/hostname checks unchanged. Core regression checks the installed Channels blocking interval and security bounds; browser idle case waits across it |
| R03-02 HIGH correctness | Delay an actual 201 response, delete that message through another authorized request, receive the tombstone, then release old 201: deleted text reappeared. Older edit snapshots also overwrote newer edits | Shared merge retains terminal tombstones and newer existing edit timestamps. Two initial unit regressions failed before the change; five final message/preview unit tests cover stale and legitimate updates |
| R03-03 MEDIUM | Editing an older message replaced the conversation's newest preview in both engines | Shared preview helper compares message IDs and same-ID tombstone/edit metadata; used for both socket events and send/edit HTTP replies |
| R03-04 MEDIUM | Open previously loaded conversation while offline: failed refresh replaced cached history with an empty timeline, while draft remained | Retain cache on transient failure; explicitly clear cached rows/cursor for 401/403/404. Successful history recovery clears only transient load errors, preserving uncertain-send feedback |
| R03-05 MEDIUM | While send response is held, use available message actions to select another edit; releasing earlier send erased that context, including after navigation/cache restore | Compare current/cached composer snapshot with the submitted attempt before clearing. Always merge confirmed message; preserve a later edit/reply selection. Regression covers active and navigated conversations |
| R03-06 MEDIUM | Actual server acceptance followed by dropped response was labeled “could not be sent”; mobile footer containing the error was hidden by responsive CSS | Localized EN/RU unknown-outcome text, visible composer-level alert with existing theme tokens. No resend. Checks cover interruption before/after acceptance, retained draft, one/zero server rows, visible feedback and keyboard-sized viewport |

Client stale-snapshot handling uses existing edit/delete metadata; no server
revision protocol was invented. Reactions remain server snapshots and are not a
globally ordered operation log. Concurrent authorized reactions and terminal
delete are tested, but arbitrary equal-timestamp/reordered snapshots are not
claimed linearizable. Stronger ordering would require a separately scoped design.

## Baseline and verification integrity

- Original source: frontend **15/15**, lint/build PASS; backend **80/80** with
  isolated PG/Redis (128.895s), system/drift checks PASS.
- Red regressions: two stale-merge unit tests and one Redis-timeout core test
  failed before fixes. Original-server idle socket test failed in both engines.
- Corrected old-client browser runs reproduced five client failures per engine:
  edit-context clearing, cached edit-context clearing, old preview, offline cache
  clearing and stale deleted-message resurrection. Peer-read filtering passed.
  The uncertain-send case was separately reproduced using the actual app alert.
- Early harness mistakes were not accepted as product results: typing into a
  deliberately disabled textarea, expecting own read events to be echoed, and
  selecting Next's empty route announcer instead of the app alert. The final
  harness uses permitted actions, checks server filtering and scopes app alerts.
- UI baseline retained the original built client while the independent Redis
  timeout fix was verified. Private build IDs/chunk hashes and JSON evidence
  distinguish those phases; no old run is relabeled as a final pass.

## Acceptance matrix

The rows below report completed runs, with retained and resumed evidence distinguished.
See [device matrix and physical checklist](RETURN-03-DEVICE-MATRIX.md).

| Scenario | Status | Evidence / limit |
|---|---|---|
| Authentication/invites/session/CSRF/privacy/member and WebSocket authorization | PASS | Full backend **81/81**, including new timeout regression; existing security controls retained |
| Model/migration drift and Django system checks | PASS | No changes detected, working synthetic PG connection |
| Frontend unit tests | PASS | **20/20**, five new focused message/preview regressions |
| Frontend lint and production build | PASS | Next16.5.3; exact isolated API build, no dependency changes |
| Lock integrity, synthetic production settings and vendor guard | PASS | Hash install34 active pins; unchanged locks; six inherited vendor-guard tests |
| Redis-backed idle WebSocket, reconnect and missed-history recovery | PASS | Both engines: idle test plus real HTTP/WS gap61 recovery in retained core run |
| Send interruption before/after acceptance, no automatic retry | PASS | Both engines: no-acceptance and accepted-but-response-dropped cases; visible feedback and retained draft |
| Duplicate/order reconciliation, concurrent edits/deletes/reactions | PASS | Both engines: concurrent two-user reactions, delete terminality, stale HTTP response, merge/order unit tests and gap61 dedupe |
| Read receipts and typing expiry | PASS | Both engines: own read event filtered, peer cursor Read, temporary typing clears after offline |
| Conversation navigation, cached history and pending edit context | PASS | Both engines: active and cached edit selection retained; offline history retained and refreshed on reconnect |
| Actual synthetic session expiry, reauthentication and cached access denial | PASS | Both engines: real synthetic DB session expiry, 401, login and authorized deep-link restoration; cached view removed on denial |
| Chromium/Firefox viewport/touch/reduced-motion/lifecycle/keyboard-sized matrix | PASS | Retained complete run: **28/28 per engine**, seven widths × EN/RU × Midnight/Crystal; both core scenarios and all effect levels; zero page errors |
| npm advisory audit | PASS | Exit0, 0 findings |
| OSV/PyPI dependency audit | FAIL | Exit1; **Pillow GHSA-rr9w-vmjp-9cg9 remains**, no suppression |
| Physical Android Chrome/Firefox | NOT RUN | No physical run executed; owner checklist remains unaccepted |
| Actual mobile OS keyboard/IME/sleep/doze/tab discard/network handoff | NOT RUN | Desktop resize/touch/visibility/network automation cannot prove these |
| Production TLS/proxy/deployment, real-data restore, independent audit | NOT RUN | Not authorized by RETURN-03 |

Full backend final result: **81 tests in 125.678s**, synthetic PG + real isolated
Redis; fanout reported 12 sockets/60 deliveries, no watcher leaks. Diagnostic
messages in deliberate authorization/cleanup failures are not hidden. Browser
teardown may cancel server tasks; zero page-error claims refer to browser events,
not absence of every server diagnostic line.

Resumed full backend result: **81/81 in139.225s**, same isolated PG/Redis,
no migration drift, fanout12 sockets/60 deliveries and no watcher leaks.
Resumed frontend unit20/20, lint and production build PASS. The completed prior
browser matrix uses the same unchanged runtime source; resumed build ID is
`iFZci9-7kCoARHOZebPQS` (private runtime/chunk hashes retained).

### Focused browser receipt / resumed final gate

| Engine | Responsive matrix | Focused reliability | Notes |
|---|---|---|---|
| Chromium151.0.7922.34 | **28/28 PASS**, retained complete run | **13/13 scenarios PASS** after targeted harness corrections | Core, all three effect levels, reduced motion and reduced transparency also passed |
| Firefox162.0.1 | **28/28 PASS**, retained complete run | **13/13 scenarios PASS** after targeted harness corrections | Core, all three effect levels and reduced motion passed; reduced-transparency override not claimed |

The full resumed focused run executed all26 scenarios: initially Chromium12/13
and Firefox11/13 passed. Remaining failures were harness expectations: reauth
legitimately returns `/?chat=1` rather than `/`, its selected-list button is hidden
on mobile, and Firefox does not expose hidden sidebar `innerText` consistently.
The harness now checks the authorized route and visible composer, reads sidebar
`textContent` with bounded UI settling, and checkpoints completed results. A
two-case repeat proved preview correct in each engine; a final session-only repeat
proved expiry/reauth in each. **13/13 per engine is the final per-scenario result,
not a claim of a single all-green26-case rerun.** No runtime change or repeated
whole investigation was needed. Initial logs and screenshots are retained.

Private receipts: `mobile-final/browser-results.json`,
`browser-resume-final/reliability-results.json`,
`browser-resume-targeted/reliability-results.json`, and
`browser-resume-session-final/reliability-results.json`. All use synthetic real
HTTP/WS and actual server payloads; page-error checks passed for successful cases.
No unavailable engine, unexecuted scenario or physical device was counted PASS.
403/404 cache-clearing branches are source-reviewed; the browser denial case uses
actual401 session expiry, and the backend suite covers outsider/membership denial.

### Commands and reproduction

`PY` is the isolated `.pqs-test/return-03/venv/Scripts/python.exe` (Python3.14.5).
Use dedicated services only; set `DJANGO_LOAD_DOTENV=false`,
`PQS_TEST_DB_PORT=29443`, `PQS_TEST_REDIS=1` for Django test settings.

```text
uv pip install --python <isolated-python> --require-hashes --only-binary=:all: -r backend/requirements.txt
PY -B backend/manage.py check --settings=config.test_settings
PY -B backend/manage.py makemigrations --check --dry-run --settings=config.test_settings
# From backend/:
PY -B manage.py test --settings=config.test_settings --noinput
# From repository root:
PY -B scripts/check_lockfiles.py
PY -B scripts/check_production.py
PY -B scripts/check_vendor_advisories.py
PY -B -m unittest discover -s scripts/tests -v
npm ci --prefix frontend --ignore-scripts --no-audit --no-fund
npm test --prefix frontend
npm run lint --prefix frontend
npm run build --prefix frontend
npm audit --prefix frontend --package-lock-only --audit-level=low --json
PY -B scripts/audit_dependencies.py
```

For browser reproduction, provision an empty `mob01_return03` database on the
dedicated cluster, run existing `scripts/mob01_browser_fixture.py` with explicit
development/synthetic DB settings and dotenv disabled, and store its JSON only
under `.pqs-test/`. Migrate that synthetic database only. Set the build's
`NEXT_PUBLIC_API_URL=http://127.0.0.1:29444/api`; run isolated Daphne29444 and
production Next29445. Set exact CORS/CSRF origin `http://127.0.0.1:29445`.

Set `MOB_BASE_URL`, `MOB_API_URL`, `MOB_FIXTURE_PATH`, private `MOB_EVIDENCE_DIR`,
`MOB_PLAYWRIGHT_MODULE`, `MOB_ENGINES=chromium,firefox`, and optional
`MOB_CHROMIUM_EXECUTABLE` / `MOB_FIREFOX_EXECUTABLE`. Playwright/browser binaries
are external test tools, not new runtime dependencies. Then run:

```text
node frontend/tools/mobile-browser-regression.mjs
node frontend/tools/reliability-browser-regression.mjs
```

For the latter, also set `REL_PYTHON` and `REL_SESSION_HELPER` to the isolated
Python and `scripts/return03_browser_session.py`. The helper refuses dotenv and
any DB other than `mob01_return03` on loopback29443; it expires a supplied synthetic
session through stdin without printing its key. It adds no HTTP endpoint.
Do not set `REL_CASES`, `MOB_ONLY_CORE` or `MOB_MATRIX_ONLY` for the full final run.
Use separate evidence directories per phase. HTTP fault injection forwards actual
requests and retains real server payloads; it does not fabricate API responses.

## Outstanding advisory and limits

Pillow13.0.0 stays pinned and flagged. The current
[upstream advisory](https://github.com/python-pillow/Pillow/security/advisories/GHSA-rr9w-vmjp-9cg9)
now names **13.1.0** as patched; freshly checked PyPI metadata still reports latest
**13.0.0** and no13.1.0 release entry. This updates the earlier RETURN-02 observation,
not the lock. No exception or green advisory claim is introduced; review an
actually published compatible fix in a separate dependency task.

Resumed audit commands: npm **exit0 / 0 findings**; OSV/PyPI **exit1 / Pillow only**,
with lock hashes verified. Upstream advisory currently labels the issue Low;
the package finding and deployment gate are not cleared by that label. No advisory,
test or permission check was suppressed. Dependency locks remain byte-identical.

Remaining gates: physical Android acceptance, broader actual OS/network lifecycle,
Pillow remediation, production configuration/source/backup/security review. Manual
retry of unknown plaintext send may duplicate; profile/tab loss may lose drafts.
E2EE readiness and PR #13 are outside this sprint and unchanged.

## Publication and next step

The owner explicitly authorizes feature commit/push and a **Draft PR to dev**.
Published implementation: **`e667c06e07f6c9eab59a5ded954695e7b01fa039`**,
[Draft PR #18 → dev](https://github.com/count-rzy/DevChat/pull/18), **14 changed files**.
No future SHA is called green. Stop for owner review before merge.
User data, credentials and unrelated worktrees must remain preserved; synthetic
services must be stopped, and private evidence must not be staged.

### Exact implementation CI receipt

[Security acceptance run52840797852](https://github.com/count-rzy/DevChat/actions/runs/52840797852)
is associated with event head **e667c06e07f6c9eab59a5ded954695e7b01fa039**.
GitHub checked out generated test-merge **5749c751fe38bb89ba66b29b1c1b62e6cbda8a6d**;
its tree and the feature tree were independently compared and are identical:
**58f7c49b3ff3042d698c4ff761bec313e739912a**. This is read-only CI-ref inspection,
not a merge into dev/main.

| Job / ID | Actual result | Scope |
|---|---|---|
| backend /163573648658 | **PASS** | **81 tests in29.329s**, synthetic PG/Redis; system/drift checks; no watcher leaks |
| frontend /163573647977 | **PASS** | Clean install, unit20/20, lint/build, unchanged lock |
| Hash install Windows /163573648458 | **PASS** | Exact hash lock, compatibility/lock/vendor guard/synthetic deploy checks |
| Hash install Ubuntu /163573650786 | **PASS** | Same gate on Linux |
| advisories /163573648625 | **FAIL** | npm0; OSV/PyPI exit1, **Pillow GHSA-rr9w-vmjp-9cg9 only**; lock hashes verified |
| [Experimental delivery run52840797786](https://github.com/count-rzy/DevChat/actions/runs/52840797786) /163573649959 | **SKIPPED / NOT RUN** | Existing workflow is scoped to PR#13/RETURN-02; not counted as E2EE acceptance or modified to broaden this sprint |

This is **four PASS and one known advisory FAIL**, not an all-green security
claim. The following documentation-only commit records the observed evidence;
its exact HEAD and new CI outcomes are recorded separately in the Draft PR body
after completion. Runtime/locks/workflow bytes remain those verified above.

Final source/private-artifact checks: first-party staged diff-check, strict UTF-8,
local links, conflict/secret-pattern scans PASS. Twelve other-worktree preservation
receipts match after publication; locks, AGENTS and workflows remain unchanged.
Browser application processes exited; dedicated Redis and PostgreSQL logs confirm
shutdown. Synthetic directories/artifacts were retained, not deleted or published.

Merge recommendation for owner review: **CONDITIONAL GO to dev only**, contingent
on accepting the scoped reliability change with its explicitly open Pillow and
physical-device gates and reviewing the exact-SHA CI receipt. **Production/release
NO-GO**. This recommendation does not perform or authorize an automatic merge.
