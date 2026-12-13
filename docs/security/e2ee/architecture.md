> **LIC-02.1 supersession, 2026-12-06:** original DevChat materials in this revision are AGPL-3.0-only, approved by count-rzy with original code/artwork rights confirmed. Proprietary licensing constraints below describe the historical LIC-01/E2EE-00 snapshot, not current copyright conditions. Library, artifact-source and security review gates remain separate; this change does not publish or enable E2EE. See [current license](../../../LICENSE).

> **2026-12-12 — [E2EE-04A](e2ee-04a-delivery.md)**. Текущий изолированный
> backend реализует [транспорт v1](e2ee-04b-api.md) для Wire CoreCrypto 11.0.4.
> Ниже сохранён первоначальный проект E2EE-00. Legacy остаётся plaintext.
> [04B](e2ee-04b-browser.md) добавляет изолированный экран одного диалога.
> Synthetic Chrome integration only. Production NO-GO.

# E2EE-00 — целевая архитектура

Статус: **DESIGN ONLY / implementation BLOCKED**, 2026-12-05. Основа: remote dev `9f2e094c147ac35b7661d4102b38c59f2c66f373`, merged PR #2. Сейчас сервер читает plaintext сообщений. Проектирование не означает внедрение E2EE/PWA или production readiness.

## Решения и совместимость

Закрытый Web/PWA messenger для10–15 приглашённых пользователей, только1:1, один аккаунт — одно активное crypto device. Android Chrome/Firefox, iOS Safari и desktop входят в будущую матрицу. Browser profile/origin/storage partition означает устройство; PWA и вкладка могут иметь раздельное storage.

После отдельно утверждённого cutover все новые диалоги E2EE-only. Отсутствие ключей/capability, смена identity и неизвестная версия блокируют send; plaintext fallback/тихий downgrade запрещены. [Legacy migration](migration-plan.md) не преобразует и не удаляет существующие данные автоматически.

Основное направление: Signal PQXDH+Triple Ratchet; browser artifact и proprietary distribution rights не подтверждены. Резерв для исследования: Matrix Olm/WASM, только после owner approval классической модели и интеграции, не fallback. [Сравнение](protocol-comparison.md), [ADR](adr-001-protocol-selection.md). Свой port/handshake/ratchet или сборка PQ primitives не разрешены.

Next.js/React/JavaScript/CSS Modules, Glisse/все темы сохраняются. Будущий crypto module работает только в client boundary/Worker, без secrets/plaintext в RSC/SSR/server actions/build. Worker разгружает UI, но не защищает от origin JS. Django sessions/CSRF/member authorization остаются источником доступа; E2EE не заменяет backend permissions. Channels передаёт opaque events, Redis — ciphertext/minimal metadata, PostgreSQL — envelopes/public keys.

Текущие `Message.content`, reply previews в serializers и `MessageReaction.emoji` — plaintext-контракт. Нельзя просто записать base64 в content и объявить E2EE. Нужен отдельный versioned API. Unique constraint на пару Conversation сохраняется: encrypted stream/epoch — будущий дочерний объект той же пары, рядом с legacy history. Модели/миграции сейчас не меняются.

Exact-username discovery, минимальные ответы/лимиты/discovery grant сохраняются. Key lookup только после разрешённого exact discovery либо общего диалога; нет list-all/bulk directory. Crypto keys не дают доступа к профилям/аватарам.

Browser A проверяет peer, шифрует, durable сохраняет state+outbox → Django авторизует и сохраняет envelope → ASGI/Redis уведомляет B → B проверяет identity/replay/AEAD через SDK, durable сохраняет state и расшифровывает локально. HTTP cursor sync восстанавливает пропуски; WS только ускоритель. Сервер видит участников, устройства, public keys, IP/размер/время и delivery cursors. Malicious origin может заменить JS и украсть plaintext: это явная граница доверия.

## Документы и этапы

- [Threat model](threat-model.md), [keys](key-management.md), [browser](browser-security.md), [message contract](message-format.md), [test plan](security-test-plan.md).
- [Mobile](../../architecture/mobile-first.md), [PWA](../../architecture/pwa-architecture.md), [deployment](../../architecture/deployment-architecture.md).
- E2EE-01: снять library/license/browser blockers; disposable prototype, vectors, interoperability, измерения. No production enablement.
- E2EE-02: reviewed client keystore, single-device, verification, durable concurrency/recovery UX.
- E2EE-03: additive envelope/key APIs, quotas, idempotency, ciphertext persistence, synthetic migration checks.
- E2EE-04:1:1 encrypted send/receive/offline/operations/receipts, обязательный новый stream.
- E2EE-05: mobile navigation/PWA/lifecycle/generic push, реальные устройства, сохранение дизайна.
- E2EE-06: согласованный legacy cutover, revoke/loss drills, adversarial review и independent integration audit.
- E2EE-07: отдельно разрешённый deployment/release после LIC artifact compliance, backup/restore и operational gate.

Каждый этап требует отдельной задачи и evidence; E2EE-02–07 не стартуют с нерешённым выбором. Вложения/multi-device вне MVP; attachment contract только зарезервирован.
