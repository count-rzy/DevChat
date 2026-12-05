# One-VPS deployment architecture

Проект, **deployment не выполнялся**. Действуют [deployment checklist](../security/deployment-checklist.md) и [LIC-01 review](../security/lic-01-license-review.md).

Compose: Caddy edge → Next.js UI/static и Django ASGI `/api/`/WS → PostgreSQL/Redis private network. Только Caddy публикует80/443; PG/Redis/ASGI/Next management ports не Internet-facing. TLS termination не расшифровывает E2EE, но origin/Next/Caddy могут заменить JS. Root одного VPS контролирует контейнеры: Compose не защищает от владельца host.

Sessions/CSRF/origin/membership сохраняются. Caddy strip/replaces forwarding headers, exact allowed hosts/origins/WS upgrade проверяются отдельно. Роли/credentials PG/Redis разделены; graph/public keys/legacy plaintext защищаются ACL. Текущие mandatory TLS Redis/remote PG verify-full требования проверяются для фактической топологии, не отключаются автоматически из-за private network.

Images/toolchains pinned versions/digests; reviewed local fonts/scripts/WASM/SW, non-root services, минимальные mounts/capabilities/egress. Runtime secrets read-only, не image layers/Git/logs. Management access отдельный. Это будущие требования, не проверенная конфигурация.

PG volume содержит новые ciphertext/public keys/metadata и старые plaintext/auth/profile данные. Redis только ciphertext/minimal events с ограниченным retention; private media не public directory. Off-host encrypted backups с key вне VPS/backup account, отдельные ACL/versioned retention/isolated restore. DB/WAL/media/config capture согласован; device E2EE secrets сервер не архивирует. Legacy retention/удаление backups — owner decision, no automatic purge.

Server restore не возвращает client sending state. Проверить directory/epoch rollback, не resurrect revoked devices; при неопределённости reverify. Incident drills включают leaked metadata/legacy plaintext и malicious JS release. Потерянные browser keys DB backup не восстанавливает.

## TLS / PQ

HTTPS/WSS защищает browser↔edge, backend TLS — межсервисные каналы; E2EE — message content browser↔browser. TLS не устраняет malicious JS. Будущий hybrid PQ TLS зависит от фактических Caddy/runtime/browser TLS1.3 groups/intermediaries/handshake sizes; canary с negotiated-group evidence/interoperability/latency/fallback. [PQC roadmap](../security/pqc-roadmap.md). Group в binary не доказывает negotiated session, transport fallback не выдаётся за PQ E2EE.

## Release / licensing

До распространения images/бинарников закрыть LIC-01 native/vendor notices/source/relinking/declaration-only provenance на точных artifacts, плюс новое crypto/WASM дерево. Redis server license отдельно от Python client. [AGPL blocker](../security/e2ee/adr-001-protocol-selection.md) не снимается private VPS/DevChat LICENSE. Clearance контейнеров не заявлен; Caddy/base OS/tooling licenses проверяются после выбора actual images, сейчас версии не назначаются и images не собираются.

До E2EE-07 owner утверждает protocol/legal model, residual threats, recovery/history/retention, host/domain/backup access и artifact release gates. Merge/main/release/deployment не разрешаются этими документами.

Источники механизмов: [Compose networking](https://docs.docker.com/compose/how-tos/networking/), [Caddy HTTPS](https://caddyserver.com/docs/automatic-https), [TLS1.3 RFC8446](https://www.rfc-editor.org/rfc/rfc8446.html). Реальная конфигурация/hybrid support не проверялись.
