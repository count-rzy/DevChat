> **Historical E2EE-00 assessment:** proprietary licensing assumptions below are superseded by owner-approved AGPL-3.0-only in LIC-02.1. Technical findings are preserved; this legal transition does not rerun or approve cryptographic integration. See [LICENSE](../../../LICENSE).

# ADR-001 — protocol selection

2026-12-05. **Architecture proposal; implementation BLOCKED.** Owner не утвердил новую legal/infrastructure модель.

Контекст: mandatory E2EE1:1, single device, async delivery, browser/PWA, proprietary DevChat и текущий Django stack. [Сравнение/evidence](protocol-comparison.md) отделяет протокол от implementation/license/audit.

## Решение

Основное направление — Signal PQXDH+Triple Ratchet(DR+SPQR). Реальный libsignal0.109.1 AGPL-3.0-only с Node native bridge и unsupported external use **не выбран для установки**, пока нет поддерживаемого browser artifact, разрешённого distribution и mobile evidence. Собственный WASM port не одобрен.

Резерв — Matrix crypto WASM19.1.0 Apache-2.0, locked vodozemac0.11.2; conditional classical Olm assessment. Не переносить Olm FS/PCS на Megolm room history. Нет PQ protection и готового адаптера к Django API. Backend replacement или low-level handshake modification не разрешены. Только после owner approval HNDL риска/integration/audit.

OpenMLS0.9.0 MIT рассмотрен, но browser/store readiness/audit delta не доказаны, group coordination избыточна initial1:1 scope. Не автоматический резерв.

**Нет подтверждённой mature реализации для всех требований. BLOCKED относится к внедрению, не к завершению documentation-only E2EE-00.** Текущий runtime не изменён; будущие encrypted streams fail closed.

## Блокеры / exit criteria

- B1 supported browser/PQ artifact: pinned interoperable PQXDH+Triple Ratchet и actual mobile matrix; либо отдельно утверждённый другой зрелый протокол. Спецификация/npm имя не доказательство.
- B2 legal: AGPL distribution conflict с proprietary restrictions требует разрешённых отдельных прав или конкретной одобренной правовой модели. Commercial license не предполагается доступной. Для reserve transitive artifact notices audit ещё обязателен; DevChat license не меняется.
- B3 audit scope/delta/advisories, [prototype gates](security-test-plan.md), verified identity и atomic durable store.
- B4 owner: строгая первая verification, история/loss/recovery, принятие либо отказ от classical HNDL риска и legacy freeze/retention.
- B5 release: сохранить [LIC-01 native/container blockers](../lic-01-license-review.md); завершить notices для реально распространяемого crypto/WASM дерева. Конфликт AGPL и artifact obligations объяснены, не скрыты blanket clearance.

## Последствия / альтернативы

Откладываем implementation, не пишем свой протокол. Django auth/privacy, Glisse/темы/данные сохраняются. Если mature library не проходит gate, owner может оставить feature blocked, отдельно пересмотреть требования или использовать внешний зрелый messenger; автоматического снижения защиты нет. E2EE-01 runtime prototype только после B1/B2 input gate либо отдельно разрешённого изолированного исследования с соблюдением лицензии.

Никакой вариант не гарантирует защиту от malicious origin JS/compromised endpoint. Все owner вопросы можно решить отдельно; код сейчас не меняется.
