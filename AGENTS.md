# DevChat â€” Agent Instructions

## Project rules

- Read `README.md` before substantial changes.
- Follow the existing architecture and work incrementally.
- Do not rewrite unrelated code or introduce unnecessary dependencies.
- Ask before making major architectural changes.

## Stack

- Frontend: Next.js App Router, React, JavaScript, CSS Modules.
- Backend: Python, Django, Django REST Framework, PostgreSQL.
- Do not introduce TypeScript or Tailwind CSS.
- Follow the additional instructions in `frontend/AGENTS.md` when working on the frontend.

## Security

- Never commit secrets, credentials, `.env` files, database dumps, or private user data.
- Read sensitive configuration from environment variables.
- Never expose private messages or protected API data to unauthorized users.
- Do not claim end-to-end encryption unless it is actually implemented.

## Quality and Git

- Inspect relevant files before editing.
- Run appropriate checks and tests after changes when possible.
- Report what changed and which checks were run.
- Preserve existing user changes.
- `main` is stable; use `dev` for integration.
- Never commit directly to `main` or run destructive Git commands without approval.

## PQS-02 safety and verification

- Use an isolated worktree; preserve developer changes, Glisse and themes. Do not copy their work into a security commit automatically.
- Use config.test_settings and synthetic PostgreSQL/Redis only; no user DB migrations without explicit permission.
- Keep fail-closed production, verified TLS, explicit hosts/origins and standard Django sessions/hashers. Do not trust forwarding headers without a reviewed boundary.
- Run lockfiles/production/advisory checks and relevant tests; distinguish local results from remote CI/browser/production evidence.
- Follow SECURITY.md and docs/security/deployment-checklist.md. No E2EE/PQC/destructive retention implementation in this scope.
- Do not merge/release. Keep AGENTS.md on dev; exclude it from future main integration by a reviewed plan without deleting the developer's file.
- Сохраняйте пользовательские изменения; тестируйте на синтетических данных. Не объявляйте непроверенное завершённым.
