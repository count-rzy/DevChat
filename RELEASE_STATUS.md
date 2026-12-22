# DevChat — alpha source snapshot

**Snapshot date:** 2026-12-22.  
**Purpose:** publish inspectable application source on `main` for the first time, not a hosted messaging service.

## Included

- Next.js/React JavaScript frontend, CSS, EN/RU UI and responsive chat experience.
- Django/DRF/Channels backend, migration history, PostgreSQL configuration and authenticated WebSocket routes.
- Locked Node/Python dependencies, synthetic test helpers, security workflow, local Windows launcher, architecture notes and third-party license inventory.
- The approved CLEANUP-01 removal of unused template SVGs and empty Django scaffold files.

## What this snapshot does *not* mean

- No public URL, container image, hosted backend, database provisioning or production deployment is included.
- It does **not** imply audited end-to-end encryption. Messages are currently server-readable; the experimental Wire integration is deliberately **not** merged.
- Attachments, real-device verification, production proxy/TLS/Redis setup, E2EE security validation, migration/backup rehearsal on real data and other checklist items remain open.
- No permission to use real accounts or real user data in synthetic tests.

## Outstanding security advisory

**Known advisory (2026-12-22):** Pillow 13.0.0 remains flagged by GHSA-rr9w-vmjp-9cg9 for an ImageMath integer arithmetic crash. No confirmed patched Pillow release is available. DevChat's inspected runtime code does not invoke ImageMath, but this is not an independent security review. The fail-closed GitHub advisory job remains **red** for this finding. The alpha **source-only** snapshot must not be deployed to real users until the security exception or an upstream fix is separately approved and recorded.

## Local development and build

See the **[complete local setup / Windows quickstart](QUICKSTART.md)** first, then [frontend details](frontend/README.md), [backend environment template](backend/.env.example), [dependency files](backend/requirements.txt), and [deployment readiness checklist](docs/security/deployment-checklist.md). Run all tools against isolated local/synthetic services. Do **not** automatically apply migrations to a real database.

Typical frontend checks in `frontend/`:

```sh
npm ci
npm test
npm run lint
npm run build
```

Backend checks must use an isolated Python 3.14 + PostgreSQL environment and `config.test_settings`, as described in the [security workflow](.github/workflows/security.yml). Successful CI checks mean the source passes that automation, not that production deployment is safe.

## Version and licensing

This branch is a source snapshot rather than a semantic-versioned stable release. See [LICENSE](LICENSE), [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), [CORRESPONDING_SOURCE.md](CORRESPONDING_SOURCE.md), and the preserved [third-party license files](third_party/licenses/). Before any deployed/redistributed binary, follow the exact-version Corresponding Source delivery and security acceptance policies.

**Рабочая альфа-версия исходников, а не production-релиз.** Реальный сервер, E2EE, вложения и все обязательные проверки развёртывания пока не готовы.
