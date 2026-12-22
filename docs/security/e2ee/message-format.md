# Ciphertext message contract — conceptual v1

Application envelope, не новый crypto protocol. Точный wire/header даёт одобренный SDK после [gate](adr-001-protocol-selection.md). Код/модели/миграции не изменены.

## Envelope / API / persistence

Внешние поля: envelope_version, approved suite_id, opaque conversation_stream_id, random client_message_id, sender/recipient device_id+epoch, opaque protocol_message bytes. Сервер добавляет server_event_id/монотонный stream cursor/receive timestamp. Никаких plaintext body/reply snippets/emoji/filenames/debug headers. Suite/version закреплены при stream creation, unknown/mismatch reject без downgrade.

Inner encrypted payload: version, operation, logical message ID, operation target/revision, client timestamp, body/data. Routing context(stream, обе device epochs, suite/version, client ID) криптографически связывается SDK AAD либо authenticated inner binding с проверкой после decrypt. HTTPS не делает внешние поля authenticated end-to-end. Если SDK не обеспечивает binding/replay semantics — adapter gate FAIL; собственный AEAD/nonce format не добавляется.

Будущие additive entities: CryptoDevice(active epoch/public identity/revoked), public PreKeyBundle(atomic claim), ConversationCryptoStream(membership/suite/epochs/status), immutable CiphertextEvent(bytes/IDs/cursor), device delivery cursors. Unique(stream,sender_epoch,client_message_id): same ID/same bytes idempotent, same ID/different bytes conflict. PostgreSQL transaction+durable server outbox публикует в ASGI; HTTP sync восстанавливает потерянные Redis notifications. Backend ограничивает envelope bytes/rate, клиент — semantic text length; нынешние4000 chars не ciphertext byte quota.

Будущий namespace `/api/e2ee/v1/`: own device register/revoke, authorized peer bundle/claim, stream create, append/sync events, delivery cursor. Это проектные имена, не существующие endpoints. Session/CSRF/origin/member/active-device checks на каждом действии. Нет list-all/bulk directory; existing exact-discovery grant/общий диалог, minimal replies/limits/case ambiguity fail-closed сохраняются. Key access не даёт profile/avatar access.

WS ciphertext.available передаёт ID/cursor или envelope; device.changed требует reverify. Существующая Channels reauthorization остаётся. Offline cursor pagination/dedupe/durable receive до ack. Gaps/out-of-order/duplicates допустимы; missing history предупреждается, полноту сервер может нарушить. Bounded skipped-key storage по SDK; overflow требует reviewed resync, не reset state.

## Функции и server-visible metadata

- Send/receive: аккаунты/пара/device/stream/IDs, время/размер/public protocol header/ciphertext видны. Body только encrypted. Padding может уменьшить size leakage после измерения, сейчас не обещается.
- Offline/retry: queue/cursor/ack/reconnect видны. Retry точных bytes из durable outbox. Replay ledger не применяет событие повторно, даже с новым server ID.
- Edit: новый encrypted event с logical target/revision; исходный ciphertext immutable. Клиент проверяет автора/конфликт. Сервер видит event size/time, не новый текст/target.
- Delete: encrypted tombstone target с проверкой автора. UX deletion не remote erase; recipient мог сохранить plaintext, backups — ciphertext. Physical purge/retention отдельно owner-approved.
- Reply: target ID внутри ciphertext, preview локальный; server serializer reply_to.content не вызывается для encrypted stream. Сервер видит новое событие, не target.
- Reaction: encrypted target/emoji/add/remove, local allowlist/dedupe/identity checks; plaintext MessageReaction не используется. Сервер видит traffic, не emoji/target.
- Delivery: authenticated device ack раскрывает max cursor/time, означает durable receipt устройством. HTTP201 — только server-stored. Read receipt opt-in encrypted control target; server видит traffic, не inner read cursor. Не дублировать в plaintext read API. E2EE unread client-computed; server pending counts approximation. Typing default OFF; если включён — encrypted ephemeral control без текста/retention, timing видим.
- History: ciphertext only. Перечитывание старого требует separately approved local archive; consumed message keys не восстанавливаются из identity. New device не получает старую историю автоматически. Server plaintext search/preview запрещены.
- Local search: decrypted доступная история в памяти либо encrypted index после review; term queries не уходят серверу, полнота ограничена local history.
- Future files/images: reviewed client encryption, per-file random secret внутри encrypted message, opaque blob ID, encrypted filename/MIME/thumbnail. Сервер видит uploader/access/size/time и может проверять byte quotas/auth, но не plaintext AV/type. Нынешние avatar content checks не применяются к opaque files. После decrypt — client type/size validation/safe rendering, без public URLs. Вне MVP.

Logs/APM/errors не содержат bodies/keys/decrypted exceptions. Redis только ciphertext/minimal IDs; push generic без previews; SSR/cache/analytics/new-stream backups без plaintext. Legacy backups остаются отдельным риском. [Test canaries](security-test-plan.md), [migration](migration-plan.md).
