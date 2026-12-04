# Security policy / Политика безопасности

DevChat is a private, invite-only messenger. This repository does not claim production readiness or end-to-end encryption. Messages are readable by the backend and database administrators. Hardening is reviewed on dev; main is stable.

DevChat — приватный мессенджер по приглашениям. E2EE отсутствует; сервер и администраторы БД могут читать сообщения. Production readiness требует проверки реального развёртывания.

## Reporting / Сообщения об уязвимостях

Use GitHub Security → Report a vulnerability if enabled, otherwise a verified private channel to the repository owner. Private reporting availability must be confirmed before production. Do not publish credentials, cookies, invite codes or user messages in issues. Provide affected versions, synthetic reproduction and impact. No response SLA or bounty is promised.

Используйте приватный GitHub Security report, если он доступен, либо подтверждённый приватный канал владельца. Его доступность ещё требует проверки. В публичных issues не раскрывайте секреты/переписку; используйте синтетические данные.

## Boundaries / Границы

- Standard Django session authentication, CSRF, password hashing and backend permissions remain authoritative. Never replace them with raw hashes or custom cryptography.
- HTTPS/WSS protects transport, not data from the server. There is no application-level message encryption.
- Production requires explicit hosts/origins, a random secret, TLS, shared Redis and verified remote PostgreSQL TLS. Never expose Redis, PostgreSQL or MEDIA_ROOT publicly.
- Keep user data, .env, media, test clusters and credentials out of Git and CI logs.
- Invite digests are transitional: plaintext codes remain for compatibility. Existing invites are not silently expired by migration0004.
- Audit success is evidence at a point in time, not proof of absence of unknown vulnerabilities.

Границы deployment, хранилищ и проверки описаны в [deployment checklist](docs/security/deployment-checklist.md), [threat model](docs/security/threat-model.md), [CBOM](docs/security/crypto-inventory.md), [PQC roadmap](docs/security/pqc-roadmap.md) и [PQS-02 evidence](docs/security/pqs-02-hardening-review.md). E2EE и PQC в приложение этой веткой не внедряются.
