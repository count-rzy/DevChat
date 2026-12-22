# Key lifecycle — проектные требования

Зависит от [ADR](adr-001-protocol-selection.md). Types/encoding/lifetimes/fingerprint/ratchet functions определяет одобренный SDK; это integration invariants, не новый протокол.

Django session разрешает API/WS; E2EE session связывает проверенные crypto identities устройств. Logout/password change/reset/истечение cookie не меняют identity автоматически и не производят ключи из пароля. Logout блокирует локальный vault; новый login требует local unlock. Явное удаление device предупреждает о потере истории.

Secrets генерируются исключительно клиентской библиотекой с browser CSPRNG. На сервер уходят device ID/epoch/public identity/suite и публичные prekeys. New active epoch атомарно отзывает старый после recent authentication и явного подтверждения; peer всё равно видит key change. Django admin не восстанавливает старые identity secrets.

Identity меняется при compromise/replacement, не молча по таймеру. Signed/one-time/PQ prekeys пополняются по upstream lifecycle и измеренному threshold; сроки/количество не изобретаются здесь. Сервер атомарно claim-ит one-time public prekey; клиент проверяет signed bundle/context через SDK. Исчерпание/невалидность означает ожидание, не plaintext fallback. Last-resort prekeys допускаются только в рамках выбранной спецификации.

## Verification

Fingerprint/safety number/QR строит SDK, с account/device binding; не ручной hash/новый формат. Сравнение по независимому доверенному каналу до первой отправки; до этого send заблокирован. При key/device change — stop/reverify, прежний локальный pin сохраняется для warning. Username rename не перепривязывает identity молча. Remote verified flag не заменяет локальное доверие. QR, полученный только с того же неподтверждённого сервера, недостаточен. TOFU-only не default.

## Durable storage и несколько вкладок

Identity/prekeys/ratchet/skipped keys/replay/outbox — IndexedDB через поддерживаемый library store, не localStorage. Шифрование blobs требует separately protected wrapping key; ключ рядом с blob не защищает от origin JS. Non-extractable CryptoKey применим лишь к реально поддерживаемым алгоритмам/store, не делает WASM raw state non-extractable и не мешает JS использовать ключ.

Один serialized crypto writer/device/session. Web Locks + fencing generation и IDB transaction/CAS исключают использование одного sending state двумя tabs. BroadcastChannel только уведомляет; sleeping stale writer после fence change останавливается. При недостаточных primitives второй context read-only для crypto. Не держать IDB transaction через произвольный network await.

Encrypt → durable commit нового ratchet и точных ciphertext bytes/client ID в outbox → network publish. Retry тех же bytes, не повторное шифрование на старом state. Receive decrypt/advance/processed-ID commit до ack/UI применения. Crash/quota/неясная durability блокируют send и требуют recovery, не reset counter. Старый sending state из backup не восстанавливается.

## Потеря, история, очистка

MVP без cloud escrow/автоматического recovery secrets. Потеря site storage/device означает потерю keys/history; password reset возвращает auth account, но новый crypto epoch создаётся явно. Старый epoch отзывается, peers повторно проверяют. Remote revoke не стирает уже скопированные secrets.

Owner должен выбрать: strict erasure без persistent readable history либо separately encrypted local archive. Компрометация archive key раскрывает сохранённую историю; ratchet FS её не защищает. Предлагается optional archive только после review/approval; до решения нельзя обещать одновременно recoverable history и secrecy всей истории при device theft. Browser eviction остаётся риском безвозвратной потери и сообщается при onboarding.

Экспорт secrets/recovery backup отложен до отдельного reviewed design с независимым recovery secret/KDF, не Django password автоматически. Удаление device: revoke epoch, stop writers, delete IDB secrets/archive/outbox/caches, clear memory best effort. JS GC/flash/swap/backups не дают forensic secure erase. Legacy server data не удаляется без отдельного согласия.

Источники механизмов: [WebCrypto](https://www.w3.org/TR/webcrypto/), [Web Locks](https://www.w3.org/TR/web-locks/), [Storage Standard](https://storage.spec.whatwg.org/). [Test gates](security-test-plan.md).
