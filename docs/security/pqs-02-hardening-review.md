> **Atomic update 2026-12-05:** пользователь разрешил integration commit и обычный fast-forward push в существующий PR #2. Теперь PR объединяет security, Glisse/themes, exact discovery и privacy; старые записи о security-only PR/двух merge ниже исторические. [Atomic integration review](pqs-02-final-integration.md). Merge запрещён.

> **Update 2026-12-05:** final integration review and local gates completed in a separate unstaged integration branch. Security-only PR2 retains a directory and must not be deployed alone. Current results and safe merge order: [Final integration](pqs-02-final-integration.md). Earlier evidence below is historical.

# PQS-02 hardening review — 04.12.2026

Статус: **LOCAL ACCEPTANCE GATE PASS**. Публикация разрешена пользователем только после этого gate; Remote CI опубликованного code commit прошёл все jobs; ссылки ниже. Merge/release запрещены. База a1c3ea0d3aaa3517829c142f713f87485f50d1c7, isolated DevChat-pqs02, feature/pqs-02-security-hardening. Исходный DevChat/dev с20 modified +6 untracked пользовательских файлов не редактируется. История/точка продолжения: [handoff](../../handoff.md).

## F-01–F-07

- F-01: свежая session/user/membership authorization на connect, timer30s, inbound/sensitive outbound; общий lock, fail-closed, cleanup; message/edit/delete/reaction/typing/read. Standard Django sessions сохранены.
- F-02: Next/eslint-config-next16.4.6 по [November advisory](https://nextjs.org/blog/november-2026-security-release), React/DOM19.3.0 сохранены. Целевые cross-spawn/typescript-eslint transitive fixes, без массового npm audit fix. Python hash lock сохранил исходные версии, добавлены channels-redis4.3.0/redis7.4.1; lock/hash/audit scripts.
- F-03/F-04: explicit development, production fail-closed, exact hosts/origins, Secure cookies/redirect/HSTS/fallback validation; обязательные shared Redis cache/layer, verified remote DB TLS. Proxy trust не включён автоматически.
- F-05: invite digest/expiry/revocation, additive migration с сохранением legacy codes; profile/avatar membership и no-store API. Plaintext retained — переходная фаза, не digest-only storage.
- F-06: SHA-pinned Actions с contents:read/persist-credentials:false, synthetic PostgreSQL/Redis, Windows/Linux hash install, frontend/backend/deploy/drift/advisory checks. Service image tags postgres18/redis8.0.5 не являются immutable digest pins; их контролирует CI owner.
- F-07: SECURITY.md, crypto-inventory, pqc-roadmap, threat-model, deployment-checklist, этот review; README/TASK/AGENTS дополнены. E2EE/PQC implementation отсутствует.

## Проверки на текущем этапе

- PASS: три исправленных теста3/3 (6.14s), полный baseline67/67 (175.477s).
- PASS: targeted messaging security/core18/18 (67.508s): race, planned rotation с HTTP refresh, cleanup failure; migration drift отсутствует; synthetic deploy check без warnings.
- PASS: финальный full Redis + PostgreSQL profile70/70 (238.213s); fanout12 sockets/60 deliveries1.49s, watcher leaks отсутствуют.
- PASS: clean frontend4/4, lint/build; после fresh npm ci повторно4/4, lint/build; lock SHA-256 не изменился.
- PASS: Windows CPython3.14.5 новый venv34 packages и Linux CPython3.14.4 новый venv33 packages (tzdata Windows-only): hash/wheel install, dependency compatibility, exact runtime checks.
- PASS: npm и OSV/PyPI audit текущего lock, Python upstream hashes. Evidence действует на момент проверки.
- PASS: Glisse/themes overlay frontend8/8, lint, Next16.4.6 production build, npm audit0.
- PASS: overlay backend75/75 (252.763s), включая пользовательские discovery/privacy regressions; исходные UI/theme файлы overlay сохранены. Actionlint1.7.12 (checksum verified), git diff --check, Python AST, local documentation links и pattern review собственных файлов PASS.
- PASS: remote push workflow для code commit d1fd1cf1b481fd8703395648fd90c84b6c419e28, все5 jobs (backend, frontend, advisories, Windows/Linux hash installs). [Run47413488266](https://github.com/count-rzy/DevChat/actions/runs/47413488266).
- NOT RUN: реальный CDN/TLS/WSS browser matrix, wrong-CA/hostname production tests, KMS, backup restore, environment/branch protection. Это внешняя приёмка deployment.

## Причины трёх прежних падений

Profile/avatar positive fixtures не создавали shared conversation и получали404; добавлены fixtures. Reaction fixture из-за PowerShell encoding содержала ?? вместо emoji и получала400; заменена Unicode escape. Исправленные три теста и полный suite прошли. Denial для посторонних проверяется отдельно, checks не ослаблены.

## Интеграция пользовательского кода

Glisse1.0.1 и темы — незакоммиченный код исходного checkout, отсутствующий в base dev. В security commit они не копируются. Overlay .pqs-test/integration создан из85 пользовательских файлов, затем наложен security patch. Views сохраняют exact discovery/case-insensitive usernames и privacy, добавляя digest lookup/safe logging; пользовательские fixture tests оставлены. Manifest overlay сохраняет Glisse и меняет только security dependencies. Исходное дерево не меняется; отдельный integration review остаётся ответственностью разработчика.

## Release blockers/откат

Не объявлять deployment ready до реальных HTTPS/WSS/proxy/Redis/PostgreSQL TLS/ACL, private media, KMS, retention/backups и GitHub policy checks. Plaintext invites, отсутствие E2EE и clean-baseline directory — явные ограничения. Запрещены merge/release в этой задаче. AGENTS не должен попасть в main будущим merge.

При rollback сохранять additive metadata; старый app игнорирует expiry/revocation, поэтому registration закрывается на edge или сохраняется исправленный backend. Не возвращать уязвимый Next. Тестирование/rollback: deployment-checklist; будущая transport PQ migration: pqc-roadmap. Не принимать NOT RUN за PASS.


## Финальная матрица и границы gate

**PASS:** все обязательные локальные frontend/backend/Redis/lock/audit/deploy/drift/install checks, isolated overlay (75 backend +8 frontend tests), actionlint и source preservation snapshot85/85. 34 собственных файла; frontend app/public не менялись. Никакие пользовательские fixtures/design не включаются в commit.

**FAIL:** активных локальных падений нет; три исторических падения исправлены и перепроверены. **BLOCKED:** внутренних blockers локального gate нет. **NOT RUN:** browser/device/реальный deployment и внешние компоненты checklist. Локальный gate даёт право опубликовать PR для review, не право на production release или merge.

Новых runtime dependencies2: channels-redis и redis, нужны shared channel layer/cache. Остальные существующие Python версии сохранены; universal lock включает platform markers/wheels. npm выводит maintenance warning для eslint9; major upgrade не выполнялся из-за scope/совместимости, advisory audit0 на дату проверки.


## Публикация

[PR2 → dev](https://github.com/count-rzy/DevChat/pull/2), code commit d1fd1cf1b481fd8703395648fd90c84b6c419e28. Dev остался на исходном SHA; merge/release не выполнялись. Этот documentation follow-up фиксирует результаты; его Actions также проверяются после push. Созданные локальные synthetic PostgreSQL/Redis остановлены без удаления данных. Исходный пользовательский checkout не изменён.
