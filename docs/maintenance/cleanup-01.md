# CLEANUP-01 — Repository hygiene / Уборка репозитория

**Date:** 2026-12-22  
**Base:** `dev` at `8e903dd0c0611897f78d7903a53021ee28fa3247`  
**Branch:** `chore/devchat-cleanup-01`  
**Scope:** reviewable cleanup; no features, migrations, auth, crypto or runtime dependency changes.

## Changes

1. Remove five leftover **create-next-app** public starter assets: `frontend/public/file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`. The examined first-party frontend page/layout/auth/UI modules, utility modules, tests, CSS and browser-tool sources do not reference them; the actual icon is configured in `frontend/app/layout.js` as `/branding/devchat-avatar.png`. The five public asset URLs are therefore intentionally removed; external consumers of those exact starter-asset URLs have not been audited.
2. Replace `frontend/README.md` starter template with accurate installation, local backend, test and limitation notes.
3. Add a concise, dated status at the top of the root README, while keeping detailed implementation history accessible below.
4. Add a tracked CLEANUP-01 checklist to `TASK.md`.
5. Remove three untouched Django scaffolding placeholders: `backend/core/admin.py`, `backend/core/models.py` and `backend/core/tests.py`. Each only imported a framework symbol and had a generated "register/create here" comment. The `core` app remains installed; `core/apps.py`, `core/views.py`, `core/urls.py`, `core/test_development.py`, and `core/tests_security.py` remain intact. This does **not** remove real models, tests, routes or admin registrations.

## Intentionally retained

- Historical `handoff.md`, TASK entries and security acceptance reports: audit trail, **not** current release readiness.
- `backend/requirements.txt`, lockfile, third-party license texts, notices, licenses and legal policy files: hashes/license provenance must not be discarded as "duplicates".
- All database migrations and test suites: historical/runtime interfaces and verification are not dead code by appearance.
- Application code and dependencies: removal beyond the verified starter assets and three empty generated Python placeholders requires full import/reference tracing and runtime tests.

## Verification status

- **Performed:** remote Git tree inspection, file content inspection, examination of the frontend references to removed starter assets, Python placeholder import/use inspection in core/config/accounts/messaging, manifest/README cross-check.
- **Not performed:** `npm ci`, `npm test`, `npm run lint`, `npm run build`, Django tests, migration checks, real browser QA. The GitHub connector can read/write repository objects but cannot run code from this remote workspace.
- **Release gate:** run the repository's `Security acceptance` workflow through a PR into `dev`, inspect all jobs, then do local browser/device verification. Do not claim a deploy or merge until separately reviewed.

## Next pass — dead code

Audit imports and runtime registrations (Django admin/apps/routes, WebSocket handlers, dynamic imports, JSX usage), then identify unused exports, unreachable code, orphan CSS and dependencies. Delete only confirmed cases after tests. Avoid weakening the E2EE security-review gate, the production-source obligations, or historical migration compatibility.

## December 22 security advisory follow-up

The first cleanup PR revealed [GHSA-rfgr-cjwv-66j6](https://github.com/advisories/GHSA-rfgr-cjwv-66j6) in transitive `semver` 6.3.1 and 7.8.5. The npm lockfile has been updated to fixed 6.3.2 and 7.8.6 with recorded SRI hashes; notices and the version inventory were synchronized. This does not change direct runtime dependencies. Registry fetch, full npm audit, OSV/PyPI audit and build must pass before PR merge. Exact patched archive license text should be independently verified before distributing a binary.

## Python advisory triage (2026-12-22)

- Pinned Django 5.2.18 → 5.2.20 and transitive sqlparse 0.6.0 → 0.6.1 using PyPI-published universal wheel hashes; no Django application code or schema changes.
- Pillow 13.0.0 still triggers GHSA-rr9w-vmjp-9cg9 (ImageMath arithmetic overflow; no confirmed patched release yet). DevChat avatar import uses image opening/verification, not ImageMath; nonetheless record this as **unresolved** without suppressing or allowlisting the fail-closed audit.
- CI must verify Python hash installation, Django regression tests and all other jobs before merging. No production deployment, no user migration.
