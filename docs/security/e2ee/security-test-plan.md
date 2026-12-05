# Security / prototype acceptance plan

E2EE-00 выполняет documentation checks. Ни один будущий crypto/mobile/deployment test ниже не выполнен; green CI этого не доказывает.

## E2EE-01 input gate / измерения

До runtime changes: owner-approved library/license path, supported pinned artifact/tag/hash/toolchain, transitive licenses/advisories, audit scope+delta и upstream interoperability vectors. Нет собственного port/handshake/ratchet. Encrypt/decrypt demo недостаточно; если mature implementation не найдена, BLOCKED остаётся.

Disposable origin/data, synthetic accounts, без production secrets. Реальные low/mid Android devices Chrome+Firefox, iPhone iOS Safari browser+PWA, desktop browsers. Записать exact OS/browser/device/build. Playwright не подменяет physical-device evidence. Проверить WASM/CSP, async offline initiation, peer verification/change, encrypted persistence.

Измерить compressed wire/uncompressed JS+WASM assets, cold/warm init, handshake/encrypt/decrypt p50/p95, UI long tasks, peak JS+WASM RAM, IDB latency/quota/retained state, initial/PQ/steady traffic при loss. Energy:30min фиксированного foreground/reconnect workload, одинаковые brightness/network, несколько повторов против baseline клиента, OS battery/thermal evidence и noise.

Предлагаемые budgets, не факты о библиотеках: additional compressed crypto assets ≤5MiB, p95 cold init ≤2s, p95 message operation ≤100ms off UI thread на минимальном target, no crypto UI task >50ms, peak added RAM ≤64MiB. Battery threshold согласовать по baseline measurements до выбора. Превышение — review/другой кандидат, не отключение checks/PQ. До измерений performance UNKNOWN.

## State / adversarial gates — E2EE-02–04

- SDK known-answer/interoperability vectors, invalid identity/signature/tag/header, wrong recipient/stream/epoch/context, unknown version/suite, downgrade/plaintext попытки.
- Unverified first peer, directory substitution, changed/revoked device, password reset/session expiry: send blocked, remote command не переписывает local trusted pin.
- Concurrent tabs/workers, lost lock/stale sleeping writer, crash до/после durable commit/network ack, quota/corrupted IDB/old restore: no state/key/nonce reuse или duplicate UI apply.
- Duplicate same ID/same bytes; same ID/different bytes; replay под новым server ID; reorder/skipped-key cap/gaps/Redis outage/reconnect. Server-stored/delivered/read различаются.
- Prekey claim races/replenishment/exhaustion/invalid signed bundle/replay initial message, без самодельной починки handshake.
- Encrypted edits/deletes/replies/reactions: authorship/conflicts/dedup/invalid target, read receipts OFF, history without keys, malicious text rendered safely.
- API/WS чужие IDs/inactive epochs, membership/CSRF/origin, exact-discovery grants/limits, отсутствие directory/bulk/profile/avatar leaks. Повторять затронутые tests, не полный PQS аудит.

## Privacy / browser gates — E2EE-04–06

Synthetic plaintext canary отсутствует в captured API/WS bytes, PostgreSQL/Redis/logs/APM/push/SSR/source HTML/caches/backup. Metadata allowlist проверяется по каждой операции [контракта](message-format.md). Secrets не в payload/localStorage/errors. Проверить и ошибки parser/crypto, не только happy path.

CSP enforced без общего unsafe-eval, injection/unsafe links, TT support/fallback, Next hydration/theme bootstrap/Glisse compatibility. Отдельно документировать, что malicious origin release обходит доверие, а не обещать CSP защиту от владельца сервера.

Persistence denied/full disk/private context/eviction/clear site data/PWA uninstall/update/separate partitions; потеря state распознаётся без fallback. Foreground/background/sleep/reboot/Wi-Fi↔cellular, auth expiry/cursor recovery/OS termination/lock handoff. Push user gesture/denied permissions, generic lock-screen preview, Android/iOS installed app; push OFF не мешает sync. Mobile back/deep links/keyboard/safe area/reduced effects и en/ru — device tests.

## Release gates — E2EE-06–07

Independent audit pinned integration/storage/delivery artifact, findings closed. Library proof/audit не заменяет DevChat review. Loss/revocation/legacy drills, incident plan. Synthetic backup restore без resurrecting old sending state. Отдельно реальные TLS/WSS/proxy/ACL/secret delivery/no-public PG+Redis. LIC-01 native/container obligations и новое crypto transitive notices tree закрыты для точных images. Deployment/main/merge/release не разрешены этой задачей.

Evidence: SHA/versions/команды/результат/ограничения, без private data. [Последовательность E2EE-01–07](architecture.md); отмечать stages complete только после их gates.
