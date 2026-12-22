# MAINT-01 — workspace synchronization and Next.js16.5.0

2026-12-05. Base: merged PR #3, actual remote dev `d7b343f97d597cc9037d113929ff4e8e259a5d19`. Branch `feature/maint-01-next-upgrade`, permanent worktree `DevChat-maint01`. No merge/main/release/deployment, E2EE, design or user database migration.

## Workspace preservation

Original dirty checkout remains on its original HEAD/status with all local bytes intact. Its88 non-generated files, including ignored local environment/media, were copied to an external private backup and SHA256 verified. Git bundle verified, binary staged/unstaged patches and per-file manifest retained privately. Regenerable node_modules/venvs/.next and Git internals are excluded from file copying; commit history/refs are in the bundle. Backup is not published.

Inventory compared27 dirty/untracked paths with dev:16 application files equal after CRLF/EOF normalization. Differences in accounts serializers/views are newer digest-based invitation/security logging changes; UI differences are newer proprietary footer/translations. Next metadata differs because dev already includes the earlier security patch/licensing. AGENTS/README/TASK/old handoff are preserved in backup rather than overlaid over current docs. No independent application-code delta was identified as missing from dev. Whitespace/original bytes remain recoverable from backup.

New worktree has private ignored env/media copies and a separate Python3.14 venv installed from existing hash-pinned requirements. Only the new env copy adds explicit development/dotenv opt-in; source env unchanged. No credentials/local data in committed files. User PostgreSQL backup is custom pg_dump with SHA256/TOC verification; real restore into a separate PostgreSQL18 cluster PASS, cluster stopped; result recorded in private receipt.

**Database compatibility limit:** read-only Django check passes; `accounts.0004_invitation_lifecycle` is unapplied in the user DB. No migration applied. Registration/invitation paths requiring new fields are not claimed ready against that DB. Owner must separately review the existing migration/backup and authorize its application; MAINT-01 does not authorize it. Frontend acceptance uses synthetic API responses, not that database.

## Upgrade and compatibility

Only direct next/eslint-config-next changed16.4.6→16.5.0, exact pinned. React/React DOM19.3.0, Glisse1.0.1, ESLint9.39.5 and every Python pin unchanged. npm reports ESLint9 deprecation; an ESLint major upgrade is outside this task and was not performed. Node24.14.1/npm11.11.0 used, Next requires Node>=20.9 and accepts React19.3; Glisse peer React/DOM>=18 fits.

Required transitive closure: same-version @next/env/SWC/eslint-plugin, @swc/helpers0.5.24, new @next/safe-image-optimization0.0.5 with12 parent/platform entries total; Next now requires sharp>=0.35.6, whose native packages/libvips1.3.5 and semver>=7.8.6 follow. tslib2.8.1 version/integrity unchanged; npm refreshed its optional classification. No unrelated version churn accepted. Optional new image backend is not enabled in config. next.config/app/CSS/API/DB models/workflows unchanged.

[Official16.5 release](https://nextjs.org/blog/next-16-5) and registry exact-version engines/peers/dependencies checked; bundled16.5 guides read under node_modules/next/dist/docs/app (directory naming changed from16.4). No codemod/agent auto-upgrade/new experiments used. Actual11 build WOFF2 hashes match prior accepted build, preserving fonts/design/provenance.

## Security release tracking

[Official upcoming December announcement,2026-12-01](https://nextjs.org/blog/upcoming-nextjs-security-release-december-2026) schedules a security release for **2026-12-15** on16.5.x; full impact/affected-version/upgrade advisories will be published with it. **16.5.0 is preparation, not that future security fix.** npm audit0 only covers currently published advisory data; unreleased issues cannot be declared fixed or inapplicable. Recheck official page/date and patched exact version on release day, perform controlled patch/build/tests/audit, then separate review/deployment authorization.

[November security release](https://nextjs.org/blog/november-2026-security-release) fixed issues in16.4.5; [October upstream update](https://nextjs.org/blog/nextjs-security-update-october-14-2026) fixed earlier issues in16.4.1 including image dependencies. Starting16.4.6 already follows those patch floors;16.5.0 is the new stable line, not a claim to resolve unreleased December findings. Actual project config has no Cache Components/use-cache/server actions/Edge API handler opt-ins; this feature inventory does not justify skipping a published security patch.

## License delta

Only52 new/changed npm versions re-audited from official exact-version tarballs, verified against lock SRI. Unchanged LIC-01 npm/Python/resource evidence retained. Current inventory:408 npm versions/412 lock paths +36 Python pin entries,388 retained legal/reference documents. Canonical UTF-8/LF text hashes checked; Windows autocrlf checkout changes CRLF bytes but not canonical content. No old legal text removed.

All license/COPYING/NOTICE/THIRD-PARTY-NOTICES texts preserved, including native safe-image vendor notices. Packages lacking standalone license retain release README plus same-release Next MIT or exact registry gitHead sharp-libvips LGPL upstream text. Embedded platform version manifests retained; observed Windows sharp0.35.6/libvips8.18.8 recorded. [Inventory](lic-01-components.json), [notices](../../THIRD_PARTY_NOTICES.md).

Existing sharp/libvips LGPL obligations continue. New native image package vendor notices identify **avif-parse2.1.0, MPL-2.0**: file-level source/notice obligations apply when distributing covered binaries/files; it is not an automatic requirement to relicense unrelated DevChat code. Covered source was not modified or vendored into application source. Native packages exist in install/lock even when the experiment is disabled, so future image/container distribution must include notices and provide applicable exact covered source access. New native/WASM redistribution remains an artifact-specific gate together with existing [LIC-01 blockers](lic-01-license-review.md). Current source/lock publication adds no unexplained copyleft conflict; no binary/container clearance or dependency replacement claimed.

## Checks and boundaries

- npm ci; frontend tests8/8; ESLint; Next production build — PASS.
- npm audit —0 vulnerabilities in published data; npm ls direct peers clean.
- Installed Edge158.0.4370.61 headless production login smoke:30 theme/intensity/language/desktop+mobile viewport combinations PASS, pageerrors0, input usable, Full mounts Glisse, Balanced/Reduced use native fallback. API responses intercepted, no real backend/user data; not physical Android/iOS/browser matrix or chat end-to-end verification.
- Django system check and read-only migration inventory — PASS, one pre-existing pending migration above; no user DB mutation.
- Final local acceptance PASS:22 publish files,776 local links, strict UTF-8, legal coverage/canonical hashes, whitespace/scope/private-data scan; original88 files/status/HEAD and backup verified. Remote CI pending the new published SHA, recorded in PR.

## Local continuation

Use the permanent DevChat-maint01 folder for new work; original dirty folder remains a preserved historical workspace. Frontend: cd frontend, npm run dev. For backend from worktree root, activate backend/.venv and set DJANGO_ENV=development and DJANGO_LOAD_DOTENV=true in the launching process before importing Django settings; merely writing these flags inside an unread .env cannot enable dotenv. Backend is subject to the pending user-DB migration gate; do not run migrate under this task. Stop frontend services before replacing build/install output. Backup includes restore receipts and is retained outside Git.
