# DevChat frontend

> **First installation / Первый запуск:** follow **[QUICKSTART.md](../QUICKSTART.md)** for PostgreSQL, `backend/.env`, virtualenv, migrations, Django admin and the Windows launcher. The command below is **not** a one-click installer.

This directory contains the Next.js / React interface for **DevChat**, an invite-only private messenger. This is an **in-development** client; it is not a standalone demo and requires a compatible Django backend for authentication and messages.

## Stack

- Next.js **16.5.0**, React **19.3.0**, JavaScript (no TypeScript)
- CSS Modules, global CSS, Glisse **1.0.1**
- English and Russian UI; responsive mobile/desktop views

The authoritative dependency versions are in [package.json](package.json) and [package-lock.json](package-lock.json). Do not edit the lockfile manually.

## Start locally (Windows)

The supported whole-project flow is from the **repository root**:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/Start-DevChat.ps1
```

The script expects an existing backend Python environment and locally configured database, checks readiness and starts the application; it **does not apply database migrations**. Review `backend/.env.example`, create a private `backend/.env`, and back up any valuable local data before intentionally applying migrations. Preserve the local development signing key. See the [root README](../README.md) for backend requirements and safety details.

Open **http://localhost:3000**. Using `127.0.0.1` instead can create a separate browser cookie scope. Stop the launcher-owned processes via `scripts/Stop-DevChat.ps1` from the repository root.

For frontend-only development **after** configuring a compatible backend:

```powershell
cd frontend
npm ci
npm run dev
```

Do not use real user accounts or a production database for browser-regression fixtures.

## Local verification

From `frontend/`:

```powershell
npm ci
npm test
npm run lint
npm run build
```

Automated browser tools live in [tools/](tools/) and need separately configured synthetic test services/browser dependencies. They should not run against a real messaging database. Tests on an emulated device are not substitutes for physical-device approval.

## Scope and status

The UI includes invitation-based auth, private 1:1 messaging, profiles, responsive chat navigation and configurable glass/motion. **Attachments, audited end-to-end encryption and production deployment remain incomplete.** Motion details and limitations: [MOTION-01](../docs/architecture/motion-01.md). Mobile device constraints: [MOB-01](../docs/architecture/mobile-first.md).

The project is licensed under AGPL-3.0-only; see the [repository license](../LICENSE) and third-party notices. This document is not a deployment approval.
