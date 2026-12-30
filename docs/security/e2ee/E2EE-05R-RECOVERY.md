# E2EE-05R — Safe integration and state recovery

Scope: experimental application integration only, using unmodified Wire
CoreCrypto **11.0.4**. E2EE remains disabled for ordinary users. **Production
NO-GO.** No deployment, real-data migration, automatic merge or release.

Русский: проверяется функциональная интеграция существующего SDK. Обычный чат
не переводится в E2EE. Запуск в production запрещён; независимое review обязательно.

## Verified sources and isolation

Fetched `dev`: `6c698dc2419aeb1ce2b38bd5eecf7484df60d3cd`.
Fetched `feature/e2ee-04a` and Draft PR #13:
`fc8152231d85f4b9b602f5f76713461c224b9421`.
Worktree: `C:/Users/HP/Desktop/DevChat/e2ee-05r`;
branch: `feature/e2ee-05r`, derived directly from the experimental HEAD.
The review target is `feature/e2ee-04a`, not `dev` or `main`.

Other checkouts were left in place, including the dirty root checkout.
Private preservation receipts record other-worktree HEADs, statuses, binary
diffs, staged diffs and modified/untracked file hashes after worktree creation.
Raw browser profiles, synthetic credentials, databases and logs stay ignored.
The synthetic PostgreSQL 18 cluster is inside this worktree at
`.pqs-test/pg04a`, loopback port **28461**. The browser fixture verifies the
actual `data_directory` before creating a uniquely named synthetic database.
Dotenv is disabled; no application database is used.

## Comparison with development

This branch deliberately does not merge RETURN-02/RETURN-03. Development uses
Next/eslint-config-next **16.5.3**; the experimental lock retains **16.5.0** and
CoreCrypto. RETURN-03 adds stale message snapshot protection, preview ordering,
and reconnect/UI handling to the ordinary chat. Its Redis channel read timeout
is 10 seconds versus this branch's 3 seconds. These changes need a separate
integration review.

A direct replacement from dev would lose experimental `/api/e2ee/` no-store
coverage, Delivery registration and legacy write guards; dev has no experimental
adapter or `/encrypted` route. Keep experimental protection while integrating
the dependency and ordinary-message changes. Dependencies, notices and runtime
lockfiles are unchanged by E2EE-05R.

## Narrow application fixes

- IndexedDB open/transaction failures and CoreCrypto database-open failures now
  report `storage`. Temporary database-key bytes are still cleared on failure.
- Invalid JSON and non-object SDK checkpoints report `storage`; no checkpoint,
  credential or identity is replaced to recover from a read failure.
- Failure to decrypt the vault wrapper reports `unlock`, with EN/RU guidance to
  check the passphrase and preserve browser data. Wrong passphrases and unreadable
  wrappers cannot reliably be distinguished. The original wrapper is retained.
- CI accepts the experimental review target and branch and includes `delivery`
  in the backend suite. Advisory checks continue to fail on findings.

Русский: добавлены понятные ошибки хранилища и разблокировки. Ошибка не даёт
разрешения удалять данные, менять identity или заново регистрировать устройство.
Криптографические примитивы, формат протокола и схема БД не менялись.

## Recovery contract

| Condition | Existing behavior retained / E2EE-05R handling |
|---|---|
| Browser restart or application reload | Unlock the existing wrapper and encrypted SDK database, reconcile directory and ordered events before allowing writes; retain pins. |
| Lost message response | Persist the exact sealed outbox attempt; reconcile events and idempotent receipts. Never infer absence from a network error. |
| Offline draft | Keep the draft only in the encrypted SDK journal; reconcile before sealing/sending. |
| Lost prepare response | Retain intent; after restart inspect reservation and SDK epoch. Abort an uncommitted reservation through existing DS APIs. |
| Lost activation response | Retain committed SDK state and reservation; retry exact activation, then reconcile the published event. |
| Repeated events / history transfer | Cursor and SDK checkpoint advance transactionally. IndexedDB transfer uses group/order plus semantic UUID; interrupted cleanup is idempotent. |
| Epoch mismatch | Reconcile the ordered log; existing reseal rules require a confirmed absent attempt, same group/authority and a strictly newer epoch. |
| Expired unpublished package | Existing publication receipt/pool logic retains identity and generates a fresh package only through the SDK. |
| Expired claimed package | Stop with `claim_expired`, preserve the claim and device. Replacement/new group incarnation remains BLOCKED. |
| SDK-reported changed fingerprint or unacceptable credential state | Persist `pin_changed` / `membership` quarantine, preserve old pins, hide the composer and prohibit verification/send/rotation from clearing quarantine. |
| Unavailable or corrupt local data | Stop the affected operation with `storage`, `unlock` or existing `device_loss`; never erase or re-enroll automatically. |
| External generation mismatch | Stop with `restore`; no plaintext fallback or outbox migration. |

The existing explicit fingerprint flow remains mandatory for initial trust.
There is **no approved replacement-identity verification/re-enrollment flow** in
this prototype. A changed identity stays blocked after restart; this task does
not invent a route back to communication. Automatic repair of a corrupt keystore,
device migration and lost-key recovery are also BLOCKED pending architecture
decisions and independent review.

Русский: первоначальная сверка отпечатков сохранена. При смене identity отправка
остаётся заблокированной и после перезапуска. Одобренного сценария замены нет;
автоматическое доверие и возврат к открытому тексту запрещены.

## Documented APIs and assumptions

The pinned package's `dist/corecrypto.d.ts` documents `Database.open`,
`CoreCrypto.transaction`, `findCredentials`, checkpoint `getData`/`setData`,
`getDeviceIdentities`, `generateKeyPackage`, `processWelcomeMessage`,
`decryptMessage` and `updateKeyingMaterial`. Transaction failures discard context
operations; application journal writes stay in the same SDK transaction as MLS
state. Database `close()` is documented as a no-op, so the document-lifetime
exclusive writer lock remains in place.

See the [pinned upstream revision](https://github.com/wireapp/core-crypto/tree/7a921e3514bd2378b388513579e147d94f04a726)
and [RFC 9420](https://www.rfc-editor.org/rfc/rfc9420.html), particularly sections
5.3 (credentials), 10 (KeyPackages), 12 (group evolution) and 14 (state sequencing).
Protocol processing belongs to the SDK. DS receipts and application cursors do
not replace MLS validation or establish trust in a replacement identity.

## Review and release limitations

The [test matrix](E2EE-05R-TEST-MATRIX.md) separates real SDK evidence from doubles.
Browser automation is synthetic desktop evidence, not physical Android/iOS QA,
human fingerprint comparison, cryptographic assurance or exhaustive crash testing.
The upstream Rust/WASM test suite is not claimed as executed.

Threat boundaries are unchanged: same-origin malicious JavaScript, compromised
devices, storage rollback/eviction, database rollback with an unchanged external
marker and unrecoverable local key loss are outside the demonstrated guarantees.
Neither encrypted storage nor this recovery check certifies production security.

Before approval: review the complete diff, outstanding identity/KeyPackage recovery
decisions, dependency findings (including Pillow), development integration,
restore authority, physical devices and the exact artifact's Corresponding Source.
Existing GPL/AGPL notices and source obligations remain intact. No SDK binary,
upstream source or legal notice is modified or published by this delta.
