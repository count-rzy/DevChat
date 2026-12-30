## RETURN-03 — Reliability / Надёжность

- [x] Continue the preserved feature/return-03-reliability worktree from verified dev234ab2f; retain all dirty files and private artifacts.
- [x] Correct confirmed Redis idle timeout, stale/tombstone merges, latest preview, transient history-cache loss, pending edit-context clearing and hidden/ambiguous send feedback.
- [x] Resume full backend81/81 with isolated PostgreSQL/Redis; frontend20/20, lint/build, schema/lock/deploy checks; retain completed Chromium28/28 and Firefox28/28 matrix evidence.
- [x] Complete focused Chromium13/13 and Firefox13/13 final per-scenario results, retaining initial harness failures and targeted-repeat provenance.
- [x] Publish implementation e667c06 in [Draft PR #18](https://github.com/count-rzy/DevChat/pull/18); exact-SHA CI: four PASS, Pillow advisory FAIL, experimental job SKIPPED. [Receipt](docs/qa/RETURN-03-RELIABILITY.md#exact-implementation-ci-receipt); no merge.
- [ ] Physical Android Chrome/Firefox acceptance; remains NOT RUN. Pillow/production gates remain open, without suppression.

Reports: [reliability](docs/qa/RETURN-03-RELIABILITY.md), [device matrix](docs/qa/RETURN-03-DEVICE-MATRIX.md).
Русский: работа продолжена без пересоздания; данные и остальные worktrees сохранены.
Commit/push/Draft PR разрешены только для этой ветки; merge/deployment/release запрещены.

## RETURN-02 — Dependency security / Зависимости (2026-12-30)

- [x] Confirm unchanged origin/dev and isolate feature/return-02-security; preserve other worktrees.
- [x] Upgrade matching Next/ESLint to 16.5.3 and compatible nested minimatch to 11.0.31 without overrides; retain React/Glisse and Python hash lock.
- [x] Review official advisories; npm audit clean, OSV/PyPI still fails for unpatched Pillow, without suppression.
- [x] Verify 80 backend tests with isolated PG/Redis, 15 frontend tests, lint/build/tree/lock/vendor checks and Chromium real HTTP/WS core regression.
- [x] Add complete backend discovery, separately scoped experimental delivery workflow and six vendor-guard regressions; refresh exact-version notices/inventory.
- [x] Publish implementation 9cec067 in [Draft PR #17](https://github.com/count-rzy/DevChat/pull/17); exact-SHA CI: five jobs PASS, advisories FAIL for Pillow only. [CI receipt](docs/security/RETURN-02-CI-RECEIPT.md), [versioned report](docs/security/RETURN-02-VERIFICATION-v1.md).
- [ ] Upstream Pillow fix and release/production gates; no hidden exception or E2EE acceptance.

Русский: проверяемый security-пакет для Draft PR; Pillow остаётся открытым.
Merge, deployment, release и миграции реальных данных не разрешены.

## CLEANUP-01 — repository hygiene (2026-12-22)

- [x] Inventory the tracked Git tree and identify the five unused default Next.js starter SVGs.
- [x] Replace the generic frontend starter README with project-specific instructions.
- [x] Add a current project overview without discarding historical implementation reports.
- [x] Address newly reported transitive `semver` ReDoS advisory GHSA-rfgr-cjwv-66j6 by patching 6.3.1→6.3.2 and 7.8.5→7.8.6 in npm lock and refreshing version inventory/notices.
- [x] Patch Django to 5.2.20 and sqlparse to 0.6.1 with official PyPI wheel hashes, preserving direct backend behavior.
- [ ] Unresolved Pillow GHSA-rr9w-vmjp-9cg9 ImageMath advisory: no known patched package release; record scoped risk and do **not** suppress the audit without separate security decision.
- [ ] Run a clean install, complete frontend/backend test suites, build and browser checks on the proposed cleanup branch (not available in the connected GitHub-only environment).
- [ ] Independently review runtime references and test evidence before removing any additional JS/Python, migration, test or security-sensitive files.
- [ ] Review and merge into `dev` only after CI and owner approval; no main/release/deployment changes.

Audit and scope: [docs/maintenance/cleanup-01.md](docs/maintenance/cleanup-01.md).

## LIC-02.1 — 2026-12-06 / License adoption

Owner count-rzy approved AGPL-3.0-only and confirmed rights over original code and
graphical materials. This revision replaces current proprietary licensing;
earlier LIC-01 statements below are historical. Third-party grants remain intact.
Владелец утвердил AGPL-3.0-only и подтвердил права на оригинальный код и графику;
предыдущие записи LIC-01 сохранены как история, сторонние лицензии не изменены.

- [x] Official unchanged AGPLv3 text, copyright/trademark/source policies and matching package metadata.
- [x] Separate clean dev and documentation-only main branches; no Wire lab/evidence/dependency import.
- [ ] Owner review and merge of both separate PRs.
- [ ] Before deployment: verified exact-version Corresponding Source bundle and prominent EN/RU source access.
- [ ] Future Wire integration: artifact-specific GPL/source notices and independent security review.

See [execution report](docs/legal/lic-02/README.md). No runtime versions, database,
design or AGENTS files are changed. Historical AGENTS licensing instructions are
superseded by the owner's LIC-02.1 directive; they do not add copyright conditions.
Publication/CI results are reported on the PRs, not assumed in this document.

# Статус задач DevChat

Отмечены только пункты, наличие которых подтверждено текущей реализацией. Ручная проверка в браузере остаётся отдельным незавершённым пунктом.

## Реализовано

- [x] Проект Django с PostgreSQL и endpoint проверки БД `GET /api/health/`.
- [x] Пригласительные коды, управление ими через Django Admin и однократная регистрация с валидацией пароля, CSRF, хешированием Django и транзакционным использованием кода.
- [x] Сессионные endpoints: CSRF, вход, выход и текущий пользователь; HttpOnly cookie.
- [x] Временные cache-based лимиты запросов входа и регистрации с ответом `429` и заголовком `Retry-After`.
- [x] Next.js страницы входа и регистрации, восстановление сессии и переключение интерфейса между английским и русским.
- [x] Модель и API профиля пользователя: чтение и изменение собственного отображаемого имени, описания и языка; чтение профиля и аватара других пользователей только при наличии общего диалога.
- [x] Точный поиск по имени пользователя после явной отправки, без каталога и частичных подсказок; серверная проверка, минимальный ответ, лимиты запросов и защита от неоднозначных совпадений по регистру.
- [x] Adaptive Liquid Glass в коде: Midnight Glass, Crystal Glass, System, сохранение выбора, три уровня эффектов, элементы Glisse 1.0.1 и CSS fallback.
- [x] При создании аккаунта создаётся профиль; миграция заполняет профили существующих пользователей.
- [x] Приватные диалоги один на один и постоянные текстовые сообщения через Django API.
- [x] Backend проверяет членство в диалоге при чтении диалога и истории/отправке сообщений; история поддерживает курсорную пагинацию до 100 сообщений.
- [x] Frontend использует API для профиля, списка диалогов, создания диалога, загрузки истории и отправки сообщений.
- [x] Тесты регистрации, приглашений, паролей, сессий, CSRF, лимитов, профилей/аватаров, прав доступа и операций сообщений, WebSocket и read-cursor.

## Ручная проверка и незавершённые задачи

- [ ] Ручная проверка в браузере английского/русского языков, fallback, сохранения языка, входа, регистрации, профиля и переписки.
- [ ] Визуальная проверка интерфейса и адаптивности в браузере.
- [ ] Проверка точного поиска, переключения обеих тем и уровней стекла в реальном браузере, включая мобильный размер и Firefox.
- [x] Загрузка, замена и удаление аватаров с серверной проверкой изображения, авторизованной выдачей и отображением в профиле/диалогах.
- [x] WebSocket-доставка новых сообщений для участников приватного диалога; аутентификация сессией, проверка origin и членства, переподключение и сверка HTTP-истории.
- [x] Временный индикатор набора текста без постоянных записей.
- [x] Read-cursor на пользователя, количество непрочитанных сообщений и WebSocket-уведомление о прочтении; статус прочтения не считается доставкой на устройство.
- [x] Редактирование своих сообщений, мягкое удаление с tombstone, ответы с безопасным превью удалённого сообщения, реакции с ограниченным набором и запретом дубликатов.
- [ ] Вложения с серверным ограничением размера/формата и приватной выдачей.
- [ ] Статус доставки на активное устройство; не показывать его на основании только записи в БД.
- [ ] Локализация всех backend ошибок, дат и будущих экранов.
- [ ] Общий cache и безопасная настройка IP/proxy для production rate limits.
- [ ] Production-конфигурация секретов, хостов, CORS/CSRF, HTTPS, развёртывание и хранение медиа.
- [ ] Финальная проверка в чистом окружении.

## Миграции и существующие данные

- `accounts.0001_initial` создаёт таблицу приглашений.
- `accounts.0002_userprofile` добавляет профили пользователей; `accounts.0003_userprofile_avatar` добавляет nullable-ссылку на файл аватара.
- `messaging.0001_initial` добавляет таблицы диалогов и сообщений; `messaging.0002` добавляет timestamps редактирования/удаления и ссылку ответа; `messaging.0003` разрешает пустое содержимое для tombstone; `messaging.0004` добавляет read-cursor на участника диалога.
- Эти миграции добавляют таблицы/поля и не удаляют существующие записи пользователей и приглашений. Откат требует отдельной оценки сохранности данных новых функций.
- Модели объявляют `CASCADE`: удаление пользователя удаляет его профиль, диалоги и связанные сообщения. Это поведение штатного удаления аккаунта; если появится функция удаления пользователей, её последствия следует учитывать отдельно.
- Во время этой задачи `migrate` к локальной базе не запускался. Перед ручным применением проверьте `backend/.env`, план миграций и наличие актуальной резервной копии важных локальных данных.

## Проверки этой задачи

Обновлено 2026-11-15: README содержит актуальный статус функций, новые API/миграции и сценарий ручной проверки в Windows PowerShell.

- `python manage.py check` — успешно, проблем не найдено.
- `python manage.py makemigrations --check --dry-run` — успешно, изменений моделей без миграций нет.
- `python manage.py check` — успешно после изменений.
- `python manage.py makemigrations --check --dry-run` — успешно; модель и миграции совпадают.
- `python manage.py migrate --plan` — успешно вывел ожидающие миграции профиля/аватара и messaging 0002–0004. `migrate --check` завершился кодом 1 из-за ожидающих изменений в локальной БД; миграции намеренно не применялись.
- `python manage.py test accounts.tests messaging.tests` — успешно, 46 тестов. Django создал и удалил отдельную тестовую БД; локальная рабочая БД не мигрировалась.
- `npm test` — успешно, 4 Node-теста: состояние прочтения, отсутствие статуса у неподтверждённых/удалённых сообщений, слияние истории и полнота EN/RU-переводов.
- `npm run lint` — успешно.
- `npm run build` — успешно на Next.js 16.4.3 после всех frontend-изменений.
- `git diff --check` — успешно; Git вывел предупреждения о преобразовании LF в CRLF.
- Django без виртуального окружения не запускался (в системном Python нет Django); повторные backend-команды запускались через `backend\\.venv\\Scripts\\python.exe`.
- Ручная проверка приложения в браузере не выполнялась.

### Повторная проверка Sprint 3 — 2026-12-01

- `npm run lint` — успешно; `npm test` — 8/8 тестов; `npm run build` — успешно при повторном запуске. Первый запуск сборки был намеренно остановлен встроенным предупреждением Next.js о безопасности.
- Django `check` — без замечаний; `makemigrations --check --dry-run` — изменений моделей нет. `manage.py test` без меток не обнаруживает тесты из-за структуры проекта; явный запуск `accounts messaging` прошёл: 51/51. В `core` тестов нет. Django создал и удалил отдельную тестовую БД; рабочая БД не мигрировалась.
- Сверены экспорты и свойства компонентов установленной Glisse 1.0.1, полнота 114 ключей EN/RU, точный поиск по username и различия Full/Balanced/Reduced в коде. Проверка поведения и отсутствия hydration mismatch в Firefox/Chrome остаётся ручной.
- Установленная Next.js 16.4.3 входит в диапазоны семи advisory от 2026-11-03; первая версия с исправлениями — 16.4.5. Обновление зависимостей ожидает согласования. `npm audit` не получил ответ от npm registry; вывод о версии основан на официальных advisory и релизе Next.js.

## Ограничения

- Сообщения и операции сохраняются через HTTP; WebSocket используется для доставки обновлений активным участникам. Вложения и подтверждение доставки до конкретного устройства пока отсутствуют.
- Язык аккаунта синхронизируется с языком интерфейса, локальные настройки браузера используются для анонимного/первого посещения.
- Лимиты запросов используют конфигурацию Django cache; локальный cache не обеспечивает общий лимит между production workers.
- End-to-end encryption не реализовано и не заявляется.


## PQS-02 — 04.12.2026

- [x] Изолировать hardening от20 modified/6 untracked пользовательских файлов.
- [x] WebSocket authorization без ping, race/rotation/cleanup regressions.
- [x] Next/eslint-config-next16.4.6, минимальный Python hash lock, advisory/hash checks, Windows/Linux install.
- [x] Production fail-closed config и shared Redis/verified DB TLS support.
- [x] Additive invite lifecycle с legacy validity; no-store и profile/avatar membership.
- [x] Full Redis/PostgreSQL70-test profile и frontend test/lint/build после npm ci.
- [x] Подготовить SHA-pinned GitHub Actions и security documentation.
- [x] Overlay backend75/75 и Glisse/themes frontend8/8; финальный локальный acceptance gate PASS.
- [x] Remote Actions code commit d1fd1cf: все5 jobs PASS, run47413488266; documentation follow-up проверяется отдельно.
- [x] Отдельный локальный review интеграции пользовательского exact-discovery/Glisse/themes; remote CI pending.
- [ ] Реальный deployment checklist: proxy/TLS/KMS/retention/backups/media.

E2EE/PQC implementation, merge и release не выполняются. Evidence: [PQS-02 review](docs/security/pqs-02-hardening-review.md). Старые ручные browser tasks остаются открытыми.


## PQS-02 Final Integration — 2026-12-05

- [x] Целевой final review security HEAD c9d139d и live PR #2/CI5 jobs.
- [x] Отдельная локальная integration/pqs-02-final-20261205: security + пользовательский код, без staging/commit/merge.
- [x] Сохранены Glisse/темы/дизайн, exact discovery, profile/avatar privacy и messaging.
- [x] Backend Redis/PostgreSQL75/75 плюс отдельные3/3 privacy regressions; frontend8/8, lint/build, npm/OSV/PyPI/hash/lock/deploy/drift checks PASS.
- [x] Подготовлены CI для PR dev/main и список5 required branch checks; remote enforcement ещё не настроен.
- [ ] Atomic integration commit + fast-forward push в существующий PR #2, затем5 remote checks на новом SHA; разрешено новым запросом пользователя.
- [ ] Review и отдельное разрешение на единственный merge полного PR #2; промежуточный security-only merge исключён.
- [ ] Browser/device и реальная deployment-приёмка; настройка branch protection владельцем.

Исходная пользовательская БД не подключалась и не мигрировалась. Migration plan/check только synthetic: check exit1 ожидаем на пустой базе. Локальный integration worktree: постоянный соседний `DevChat-integration-pqs02`. Подробный отчёт и безопасный порядок merge — `docs/security/pqs-02-final-integration.md` внутри этого worktree; этапы и точка продолжения — handoff.md.

## PQS-02 Atomic Integration — 2026-12-05

- [x] Worktree перенесён из Temp в постоянный каталог; пользовательские файлы и accepted code сверены по SHA-256.
- [x] Подготовлена инструкция owner-only branch protection для dev; настройки не менялись.
- [ ] Commit/push и итоговые5 remote checks фиксируются в [PR #2](https://github.com/count-rzy/DevChat/pull/2/checks) и handoff.

Пройденные локальные75+3 backend/8 frontend checks повторно не запускались. Новый запрос разрешает только commit/push/update PR, не merge/release/main/E2EE.


## LIC-01 — Proprietary licensing, 2026-12-05

- [x] LICENSE v1.0 count-rzy2026 All Rights Reserved, inspection only, law/GitHub/third-party carve-outs.
- [x] Audit396 npm +36 Python pins, Glisse/fonts/templates/history/owner confirmations; THIRD_PARTY_NOTICES/inventory375 license texts.
- [x] Copyleft obligations and binary/native redistribution blockers explained in LIC-01 review; dependencies not replaced.
- [x] private:true/license:UNLICENSED and lock metadata; minimal EN/RU copyright in existing footer styles.
- [x] Frontend8/8 tests, lint/build PASS; runtime dependency versions unchanged.
- [x] UTF-8/hash/link/source/dependency-invariance local gate PASS.
- [x] Publish UTF-8/hash/link/secret/artifact scan PASS; исходный dirty worktree сохранён.
- [ ] Authorized LIC-01 commit/fast-forward push; exact outcome in PR #2 Checks.
- [ ] All5 remote jobs on new LIC-01 SHA.
- [ ] Future binary/container compliance and owner decisions — separate release gate.

[LIC-01 review](docs/security/lic-01-license-review.md). Original dirty checkout read-only. No merge/main/release/visibility/E2EE.

## E2EE-00 — Mobile-first architecture / 2026-12-05

- [x] Проверены merged PR #2 и actual remote dev9f2e094; отдельный permanent worktree/feature branch, исходный dirty checkout не изменяется.
- [x] Созданы12 requested documents: [index](docs/security/e2ee/architecture.md), threats/protocols/keys/browser/envelope/migration/tests/ADR/mobile/PWA/deployment.
- [x] Exact versions/licenses/audit scope: Signal PQXDH+Triple Ratchet — основное направление; libsignal0.109.1 AGPL/Node/browser blockers объяснены; Matrix WASM19.1.0 Apache-2.0 — conditional classical reserve; OpenMLS0.9.0 рассмотрен.
- [x] Определены prototype gates/E2EE-01–07 и malicious-JS/device/history ограничения. Runtime/UI/dependencies/schema/data не изменяются.
- [x] Финальный docs gate:15 Markdown files strict UTF-8,55 local links, diff/secret/scope checks PASS; original86 file hashes/status/HEAD unchanged. Runtime tests не повторялись: только Markdown.
- [ ] E2EE-01 implementation input gate — BLOCKED; E2EE-02–07 не начаты.
- [ ] Crypto/mobile/PWA tests, independent integration audit/deployment/release не выполнялись.

English: design only; implementation selection BLOCKED. No E2EE/PWA/deployment/security guarantees are claimed implemented by this task.

## MAINT-01 — workspace sync / Next.js upgrade,2026-12-05

- [x] PR #3 merged, актуальный remote dev d7b343f; отдельный permanent DevChat-maint01 / feature/maint-01-next-upgrade.
- [x] Inventory dirty checkout, verified private filesystem/Git bundle backup и PostgreSQL dump; исходные env/media/БД/файлы не менялись.
- [x] Контролируемое next/eslint-config-next16.5.0 и необходимая transitive closure; React/Glisse/ESLint/Python pins сохранены.
- [x]52-version license delta, vendor notices, MPL avif-parse2.1.0 analysis, current inventory/notices/texts обновлены; LIC-01 binary/container gates сохраняются.
- [x] Frontend8/8, lint/build, npm audit0, Edge fixture30 cases PASS; не physical-device/chat E2E verification.
- [x] Final local gate:22 publish files,776 links, strict UTF-8/legal canonical hashes/limited lock/scope/secrets PASS; original88 files/status/HEAD unchanged. Real PostgreSQL18 isolated backup restore PASS, own cluster stopped.
- [ ] Remote CI on new MAINT-01 SHA after publication.
- [ ] Existing accounts.0004_invitation_lifecycle against user DB — separate owner approval, NOT applied.
- [ ] **2026-12-15:** recheck [official Next security announcement](https://nextjs.org/blog/upcoming-nextjs-security-release-december-2026), read released advisories, select exact patched16.5.x, update lock/legal delta, run tests/lint/build/audit and request deployment review.16.5.0 is not that unreleased fix; no CVEs/affected range invented.

[MAINT-01 review](docs/security/maint-01-next-upgrade.md). No E2EE/design/main/merge/release/user migration. English: maintenance preparation only; December15 patched release and user-DB migration remain separate gates.

## MAINT-02 — Workspace & Database Readiness / 2026-12-06

- [x] Permanent `DevChat-maint01` synchronized to fetched `origin/dev` `63982fb5a136a3ba1b413c69db38f66da8eb9561` on `maintenance/maint-02`; original dirty checkout unchanged.
- [x] Original 88 files/HEAD/status and previous backup verified; workspace `.env`/media and all user database rows preserved. Previous database backup matches current data.
- [x] Fresh private custom PostgreSQL backup: SHA-256/TOC and full isolated restore verified; no local data or secrets published.
- [x] Django system check and migration drift check PASS; initial plan contained only `accounts.0004_invitation_lifecycle`. Restored-copy rehearsal PASS, preserving all legacy rows and validating invite digest backfill; existing expiry/revocation remain NULL.
- [x] Isolated PostgreSQL18 + Daphne + Next16.5 dev + installed headless Edge smoke PASS: EN/RU UI login, send201, peer WebSocket receipt, reload persistence, unauthenticated401, missing-CSRF403, pageErrors0. Synthetic data only; services stopped. Full suite/build/audits not repeated; physical-device and production checks not claimed.
- [x] Separate owner approval received; `accounts.0004_invitation_lifecycle` applied to user database. Every legacy row/field preserved, invite digests validated, `.env`/media unchanged; system check and `migrate --check` PASS, no pending migrations.
- [ ] Owner-managed branch protection remains deferred; no remote settings changed.

Русский: worktree и backup готовы; вход и обмен сообщением проверены через настоящий UI/backend на синтетической БД. После отдельного разрешения миграция пользовательской БД применена; сохранность всех прежних строк/полей подтверждена, digest корректны, неприменённых миграций нет. Branch protection отложена. Дизайн и зависимости не менялись; E2EE, main, merge и release не затрагивались. PR #4 merged и post-merge CI5/5 PASS — исходные сведения пользователя для этого этапа, повторный аудит CI не выполнялся.

## MOB-01 — Mobile First Experience / 2026-12-06

- [x] Full-screen mobile list/chat, Back/Forward/deep link, per-chat in-memory draft/history/scroll, accessible search/profile/settings; desktop preserved.
- [x] Multiline composer, visual viewport/safe-area handling,44px touch targets, long press + accessible actions, no horizontal overflow, anchored pagination/incoming messages.
- [x] Liquid Glass settings preserved; reduced-motion/transparency rendering and mobile effect costs addressed without runtime additions.
- [x] Isolated real HTTP/WS browser gate:84/84 viewport/language/theme cases on Chromium151.0.7922.34, Firefox159.0 and WebKit27.2. Separate same-build targeted regressions on all3 engines PASS: touch actions, draft/scroll navigation, anchored pagination, peer realtime, offline gap61/no duplicates, resume auth/history and resized keyboard viewport; System/Full/Balanced/Reduced and Chromium reduced-transparency checks PASS. Local screenshots retained, pageErrors0.
- [x] Frontend tests10/10, lint, production build, preservation/scope/UTF-8/secret/whitespace checks PASS. Backend check passed on synthetic configuration; no local full backend/audit rerun.
- [ ] Physical Android/iOS keyboard, safe-area/edge Back, OS sleep/tab discard and real network handoff QA; owner branch protection remains deferred.

English: drafts/history are memory-only; reload/tab discard loses them. No offline outbox, persistent plaintext cache, E2EE, Service Worker or push. Runtime details and evidence boundaries: [mobile-first architecture](docs/architecture/mobile-first.md). PR #5 was still open/unmerged when MOB-01 began; base is actual remote dev63982fb5. MAINT-02 user migration was already separately approved/applied in the previous task; MOB-01 does not migrate or mutate user data.

Публикация разрешена после этого local gate: commit `feat: implement mobile-first messaging experience (MOB-01)`, feature push и PR→dev, без merge/main/release. Точный опубликованный SHA и5 remote job outcomes фиксируются в PR Checks и private final handoff после создания коммита, чтобы не приписывать результаты будущему SHA. [CI этой ветки](https://github.com/count-rzy/DevChat/actions?query=branch%3Afeature%2Fmob-01-mobile-first).

## MOB-01 ? PR #6 branch synchronization / 2026-12-06

PR #5 is now merged into dev (`96ea40c`). At the owner's explicit request, current `origin/dev` was merged into `feature/mob-01-mobile-first`, preserving the complete MAINT-02 and MOB-01 records above. Earlier statements that PR #5 was open describe the original MOB-01 acceptance only. Application code and dependencies are unchanged by this synchronization. Branch protection and physical-device QA remain deferred. PR #6 remains open; no PR merge, main change or release is authorized. New commit CI is verified separately after publication.
# MOB-02 — Visual Overhaul & UX Stabilization / 2026-12-06

- [x] PR #6 confirmed merged; `feature/mob-02-visual-overhaul` created from current remote dev `671155d9b146316b7c815a139fe3fd9186d458e6`.
- [x] Auth split layout, floating rail/list/detail, typography/material tokens, empty state, composer, message controls, settings/profile/dialogs redesigned; Midnight/Crystal/System and all intensity levels retained. Django/PostgreSQL details moved to settings diagnostics; branding/copyright retained.
- [x] Registration loss reproduced in browser (Full cleared username, nested selector spans clipped). Stable native forms/selects/dialogs and direct-caption CSS replace intensity-driven interactive remounts; Glisse reserved for optical decoration.
- [x] Persistent local development signing key, PostgreSQL sessions and 30-day HttpOnly/Lax cookie; production Secure/CSRF/WS checks preserved. Auth restoration distinguishes network failure from 401.
- [x] Frontend tests10/10, lint/build, targeted backend7/7, Django check/migration/drift checks PASS. MOB-01 browser matrix84/84 and core regressions on Chromium/Firefox/WebKit PASS (synthetic real HTTP/WS, no physical-device claim).
- [x] Final production-build visual/session gate PASS:26 screenshots, EN/RU selectors/values/focus, unsaved profile state, offline/retry and persistent Chromium profile + verified backend process-tree restart. Launcher syntax/occupied-port protection/start-stop-start and localhost HTTP checks PASS; both local servers left running.
- [x] Owner visually approved MOB-02 on 2026-12-06; current design frozen. Exact requested feature commit, ordinary push and PR to dev authorized; merge/release prohibited.

English: local redesign approved by owner; physical devices and owner branch protection remain deferred. No new runtime dependencies, schema changes, E2EE or PWA. Private evidence stays under ignored `.pqs-test/mob02/`.

Publication: existing local acceptance is retained without rerunning tests. Exact published SHA, PR and five remote CI outcomes are recorded in PR Checks and the private publication receipt after publication; no result is attributed to a future SHA.


## MOTION-01 — Living Liquid Glass / 2026-12-06

- [x] `feature/motion-01` created from fetched remote dev `d4becebd868ab0fc323baa2df292412947e3f190`; approved MOB-02 design preserved.
- [x] Shared duration/easing/stagger/press tokens, rail indicator, settings segments, glass highlights, theme transitions, dialog/menu motion, mobile panels, arrival-only messages, reactions/badges, skeletons and typing dots.
- [x] Native scroll retained: edge fades, themed scrollbar with WebKit fallback, localized floating date, latest-message transition, anchored pagination and memory-only position/drafts. Connection/recovery overlays avoid moving history.
- [x] Auth entrance, optical emblem, focus/validation and autofill styling; stable input identity/values/focus. No green horizontal auth line reproduced; origin remains unresolved.
- [x] Unit tests15/15, lint and production build PASS. Chromium/Firefox/WebKit motion gate108 auth combinations +2 forced Chromium autofill cases; viewport matrix84/84 and all3 real HTTP/WS core regressions PASS (synthetic data, pageErrors0).
- [x] Last focus/scrollbar/press/date/arrival refinements verified on the final build:6/6 desktop/mobile cases across3 engines. Keyboard Tab/Shift+Tab/return, discovery autofocus, locale date reset, only-new-ID animation and Reduced cancellation PASS.
- [x] Browser profiling and two short synthetic WebM recordings prepared. Isolated Chromium6 samples: p95 frame16.8–17.0ms, max50ms, CLS0, long tasks0; raw CDP traces retained. Headless lab evidence only.
- [x] Owner visually approved MOTION-01; approved runtime frozen.
- [ ] Physical Android/iOS keyboard/GPU/OS checks and real saved-credential Firefox autofill.
- [ ] Green-line provenance if the owner can still reproduce it. Do not assign a cause without evidence.
- [x] Owner explicitly authorized the exact MOTION-01 commit, ordinary push and PR to dev; merge/release/main changes remain forbidden. Final SHA/PR/five-job CI results are recorded after publication in PR Checks and the private receipt.

Русский: motion-система реализована поверх MOB-02; frontend/backend контракты, зависимости, лицензии, пользовательская БД и E2EE не менялись. Проверки используют отдельную синтетическую БД. Handoff и [описание motion](docs/architecture/motion-01.md) обновлены; записи и profiling — в ignored `.pqs-test/motion01/`. Визуальная приёмка владельцем пройдена; физические устройства остаются открытыми.

- [x] MOTION-01 owner-review servers restored: localhost3000/8000 HTTP200; Django check/migration readiness PASS, no migration applied. Synthetic services stopped.
