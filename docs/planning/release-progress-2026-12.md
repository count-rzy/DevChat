# DevChat — release progress / Прогресс релиза

**Snapshot / Срез:** 2026-12-13 (Asia/Yerevan)  
**Target / Цель:** DevChat v1.0  
**Milestones / Контрольные точки:** **5 / 10 (50%)**

> **RU:** 50% — доля завершённых контрольных точек, **не** оценка объёма оставшейся работы и **не** показатель готовности к production. Этот документ фиксирует прогресс проекта, а не подтверждает криптографическую безопасность.
>
> **EN:** 50% is the share of completed milestones, **not** an engineering-effort estimate or a production-readiness score. This is a project-progress snapshot, not a cryptographic security certification.

## Release tracker / Релизный трекер

| | Milestone / Контрольная точка | Status / Статус |
|---|---|---|
| 1 | Core messenger / Основной мессенджер | ✅ Complete / Готово |
| 2 | Liquid Glass & Motion Design | ✅ Complete / Готово |
| 3 | First physical Android acceptance / Первая физическая Android-приёмка | ✅ Complete / Готово |
| 4 | Cryptographic prototype / Криптографический прототип | ✅ Complete (prototype only) / Готово (только прототип) |
| 5 | AGPL-3.0-only adoption / Переход на AGPLv3 | ✅ Complete / Готово |
| 6 | E2EE integration in the main messenger UI / Интеграция E2EE | ⬜ Not accepted / Не принята |
| 7 | Encrypted attachments / Зашифрованные вложения | ⬜ Pending / Ожидает |
| 8 | PWA & Push | ⬜ Pending / Ожидает |
| 9 | HTTPS, independent security review & deployment / HTTPS, аудит и развёртывание | ⬜ Pending / Ожидает |
| 10 | DevChat v1.0 → `main` | ⬜ Pending / Ожидает |

## E2EE work in progress / Текущая работа над E2EE

**RU:** По локальным отчётам разработчика, E2EE-04A (Django Delivery Service) и E2EE-04B (официальный Wire CoreCrypto 11.0.4 в браузере) реализованы в отдельном незакоммиченном worktree. Исправления E2EE-04AB-FIX закрыли пять из шести замечаний первоначального аудита, включая все три HIGH в проверенных сценариях. F04 (истёкший KeyPackage claim) остаётся **частично решённым**: небезопасное продолжение блокируется, а полноценная замена claim требует дальнейшего дизайна и проверки. Реальная смена identity при прежнем ClientId и некоторые ошибки загрузки ресурсов требуют отдельной проверки. Финальная E2EE-04AB-REGATE не зафиксирована как завершённая.

**EN:** Per developer-supplied local reports, E2EE-04A (Django Delivery Service) and E2EE-04B (official Wire CoreCrypto 11.0.4 browser integration) exist in a separate uncommitted worktree. E2EE-04AB-FIX reportedly resolved five of six initial audit findings, including all three HIGH findings in tested scenarios. F04 (expired KeyPackage claim) remains **partially resolved**: unsafe continuation is blocked, but complete claim replacement needs further protocol design and validation. Real identity replacement under an unchanged ClientId and certain resource-load errors still require targeted verification. Final E2EE-04AB-REGATE has not been reported complete.

**RU:** Эти локальные исходники, приватные отчёты, дампы и браузерные профили **не включены в этот PR**. Текущие legacy-диалоги по-прежнему имеют plaintext-пути. Новое E2EE не включено для пользователей. **Production — NO-GO.**

**EN:** The local implementation, private reports, database dumps and browser profiles are **not part of this PR**. Existing legacy conversations still have plaintext paths. E2EE is not enabled for users. **Production — NO-GO.**

## Next actions / Следующие шаги

1. **E2EE-04AB-REGATE** — targeted verification of identity change, fail-closed claim handling, browser resource errors, and preservation.
2. **Publication / Публикация** — only after acceptance: commit the reviewed code to a feature branch and open a Draft PR against `dev`; verify CI on the exact SHA. No automatic merge.
3. **E2EE-04C** — integrate E2EE into the normal messenger UI without plaintext fallback.
4. **Further release gates / Остальные этапы** — encrypted attachments, mobile/PWA behavior, external security review, verified Corresponding Source, HTTPS/deployment, and v1.0 release.
5. **Planned project pause / Плановая пауза:** after the accepted handoff, the owner intends to revisit DevChat on **2026-12-20**. This is a planning date, not a security or release deadline.

The detailed E2EE architecture and security boundaries are documented in [E2EE-00 architecture](../security/e2ee/architecture.md). Licensing and source delivery requirements are in [CORRESPONDING_SOURCE.md](../../CORRESPONDING_SOURCE.md).

**Scope of this change / Область изменения:** documentation-only; no application code, dependencies, database schema, keys, deployment settings, or `main` changes.
