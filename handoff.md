## E2EE-04AB-FIX · 2026-12-13

Локальные изменения в том же незакоммиченном worktree. Production NO-GO.
[Правила блокировки и ручной перепроверки](docs/security/e2ee/e2ee-04b-api.md).
F01, F02, F03, F05 и F06 исправлены в проверенных границах. F04 частично
закрыт. Новая публикация пакета после истечения возможна при проверке пула.
Для истёкшего уже выданного claim нет согласованного перехода на новую
инкарнацию. Не менять привязку, не переиспользовать пакет и не удалять
запись. Сначала требуется решение владельца, далее направленный REGATE.
Отдельно проверить смену pins при настоящем peer commit с прежним ClientId,
двухклиентские гонки переключения, перенос истории при отказах и rollback.
Локальный отчёт расположен в игнорируемом каталоге
`.pqs-test/e2ee-04ab-fix/e2ee-04ab-fix-report.md`. Не публиковать evidence
и профили браузеров. Предыдущие разделы ниже относятся к ранним версиям.

English — local remediation only. Expired claims require an owner-approved
group retirement policy. No publication or deployment authorization.

## E2EE-04B — 2026-12-12 / Browser handoff

**Production NO-GO.** [Отчёт, доказательства и ограничения rollback](docs/security/e2ee/e2ee-04b-browser.md).
Продолжать в этом же worktree `feature/e2ee-04a`. Изменения 04A и 04B
не закоммичены. Backend 04A сохранён. Не применять миграции к пользовательским
данным. Клиентская проверка использует отдельную синтетическую БД и два профиля.
Результат — 6/6 client tests и 19/19 Chrome, 3 сообщения плюс 2 commit,
ACK 5/5, 0 записей в legacy Message. Штатные перезапуски Chrome подтвердили
сохранность идентичностей и восстановление при потере ответов message/activate.

Исходники — `frontend/app/lib/e2ee/`, `frontend/app/encrypted/page.js`,
ресурсы EN/RU и инструменты `frontend/tools/e2ee-*`, `prepare-wire.mjs`.
Команда подготовки SDK — `npm run wire:prepare` из frontend.
Сценарий проверяет физический путь отдельного кластера, создаёт свою БД
и сам запускает временные Next и Django. Профили, тестовые БД и generated
assets находятся вне состава Git. В этой сессии тестовый кластер остановлен.

1. Сначала независимо проверить staged recovery, идентичности, outbox,
   replay, защиту от отката и границы между OPFS и IndexedDB. Подтвердить
   аварийное завершение, квоты и поведение при частичном удалении данных.
2. Отдельно спроектировать переход старого UI, блокировку ввода секрета
   в legacy-клиенте, смену устройства, отзыв сессий и повторную регистрацию
   после restore. Нельзя автоматически перепривязывать старый outbox.
3. Проверить Android Chrome/Firefox, целевую сборку и CSP. До распространения
   закрыть Corresponding Source, транзитивные notices, исходники и параметры
   сборки именно этих JS/WASM. Корневая LICENSE не менялась.

English — the isolated screen is disabled by default. One conversation per
device. No authorization to publish, merge or deploy.

## E2EE-04A — 2026-12-12 / Handoff to 04B

**Production NO-GO.** Server transport only. Legacy messages remain plaintext.
No production migration or publication. Ориентир для следующего этапа —
[контракт v1](docs/security/e2ee/e2ee-04b-api.md) и
[решения и порядок восстановления](docs/security/e2ee/e2ee-04a-delivery.md).

База `origin/dev` на старте — `8e903dd0c0611897f78d7903a53021ee28fa3247`.
Работа в `feature/e2ee-04a`, без staging и commit. Исходники в
`backend/delivery/`. Изменения существующего runtime ограничены подключением
приложения и маршрутов, no-store и защитой legacy-записи. Отдельная миграция
создаёт только новые таблицы и ограничения. Библиотеки и Wire SDK не добавлены.
Старые записи handoff ниже фиксируют предыдущие этапы.

### Проверки

На выделенном loopback-кластере PostgreSQL 18.4 через `config.test_settings`
без чтения .env и подключения к пользовательским данным прошли Django check,
makemigrations --check --dry-run и 40/40 тестов. Повторять только на выделенном
синтетическом кластере с проверенным портом в PQS_TEST_DB_PORT и PQS_TEST_REDIS=0.
Из backend с существующим окружением и DJANGO_SETTINGS_MODULE=config.test_settings
выполнены следующие команды.

```powershell
python manage.py check
python manage.py makemigrations --check --dry-run
python manage.py test delivery messaging.tests.ConversationApiTests messaging.tests.MessageOperationsApiTests messaging.tests.ConcurrentConversationCreationTests accounts.tests.AccountEndpointTests.test_login_and_failed_login accounts.tests_security.InvitationSecurityTests accounts.tests.ProfileEndpointTests.test_authenticated_user_can_read_and_update_own_profile --noinput
```

20 тестов delivery используют отдельные соединения PostgreSQL, управляемый
откат суффикса журнала, синтетические кадры и действительные Django sessions.
20 регрессий охватывают затронутые операции, приглашения, профиль и логин.
В дополнительном локальном сценарии до delivery.0001 созданы пользователи
(включая hp), диалог и сообщение. Сравнение всех полей этих строк после
миграции прошло. Два процесса одновременно получили один UUID. После prepare
создана отдельная копия PostgreSQL через CREATE DATABASE TEMPLATE. Исходная
БД приняла activate, message и отмену. На более ранней копии после повышения
внешнего счётчика запросы status, activate и prepare вернули 503.
После restore старые поколение и токен отклонены, прежняя группа закрыта,
резерв и legacy-строка сохранены. Вспомогательные сценарии и данные остаются
в локальном игнорируемом каталоге. Это не проверка боевых резервных копий,
Redis, браузеров, устройства или криптографии SDK.

### Порядок продолжения

1. Сначала проверить настоящие кадры Wire 11.0.4 в изолированном клиенте,
   привязку D к Basic ClientId, ручную сверку двух отпечатков, Welcome и
   отказ при изменении состава. Не запускать initialize автоматически при
   открытии старой переписки.
2. Сохранить в SDK-транзакции минимальный журнал credentials, publication,
   creation/claim, staged intent, receipt, verified pins, cursor и sealed outbox.
   До изменения ratchet проверять квоты. Перенос истории в отдельное зашифрованное
   хранилище делать по устойчивому transfer ID с идемпотентной записью
   и последующей очисткой журнала. Не заявлять общую транзакцию двух хранилищ.
3. Проверить прерывание на каждом шаге, stale/offline клиента после restore,
   исчерпание места, отсутствие fallback и двуязычные состояния. До выпуска
   нужны независимое review, согласование границ восстановления и хранения,
   требования по исходникам и лицензиям, физические Android Chrome/Firefox.
   Автоматического обнаружения отката одновременно с внешним счётчиком нет.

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

> **CURRENT MOTION-01 — 2026-12-06:** owner visually approved the implementation and explicitly authorized the exact commit, ordinary feature push and PR to dev. Approved runtime frozen; no merge/release/main changes. See the final publication section; earlier pending-review statements are historical.

> **CURRENT LIC-01 — 2026-12-05:** proprietary license/notices/source audit prepared on2a46307; local UTF-8/invariance/source-preservation and frontend8/8/lint/build PASS. Owner rights confirmed. Binary/native redistribution remains separately gated. New SHA/remote5 CI pending publication; only LIC-01 commit/push allowed, no merge/main/release.

> **CURRENT — Atomic Integration, 2026-12-05:** local acceptance75+3 backend/8 frontend PASS ранее. Пользователь разрешил один integration commit и fast-forward push в существующий PR #2; merge/release/main запрещены. Worktree теперь постоянный DevChat-integration-pqs02. Актуальный remote SHA/CI — PR #2 Checks, история предыдущих этапов ниже.

> **CURRENT 2026-12-05 — Final Integration:** локальная integration-ветка подготовлена,75+3 backend и8 frontend checks PASS; изменения unstaged. Продолжение и безопасный merge order — последние Stage1–5 и report в integration worktree. Старые STOP/публикация PQS-02 ниже относятся к предыдущей работе. Merge и main запрещены текущим заданием.

# DevChat — PQS-02: handoff, обновлён 04.12.2026

**CURRENT 05.12:** PQS-02 implementation и локальная/удалённая приёмка завершены; PR открыт для developer review. LOCAL ACCEPTANCE GATE PASS. Code commit d1fd1cf опубликован, PR2 в dev открыт, remote push CI всех5 jobs PASS. Merge/release запрещены. Ранние STOP/FAIL/BLOCKED записи ниже — история, итоговые сведения в последних разделах.

> Восстановлено из текста отклонённой команды Codex. Состояние проекта передано по его отчёту; локальные файлы и процессы независимо не проверены. Автоматическая инвентаризация в конце не выполнялась.

## Статус и границы продолжения

Работа ОСТАНОВЛЕНА по прямому запросу пользователя для сохранения контекста. PQS-02 НЕ завершён. Не расширять scope, не реализовывать новые функции и не запускать проверки до нового поручения продолжить. Последний ответ о прогрессе: ориентировочно 55%, не acceptance gate.

Текущий запрос разрешает сохранить изменения и этот handoff; локальный WIP commit допустим при необходимости. Commit не создан: все изменения уже сохранены в отдельном worktree, staged пуст. Push, merge, release запрещены текущим запросом. Старое поручение о PR не считать разрешением на публикацию после этой остановки.

Полный исходный запрос PQS-02: `<local-attachments>/b437dc6e-0d66-4233-821f-075ee003f9c9\Pasted text.txt` (читать UTF-8). Он заменил первоначальный READ-ONLY аудит PQS-01 и разрешил изолированную реализацию F-01–F-07. Не повторять аудит с нуля. Не применять миграции к пользовательской БД. Не раскрывать реальные секреты/переписку. Не внедрять E2EE, ML-KEM/ML-DSA, собственную криптографию. Не менять дизайн, не удалять Glisse и темы.

## Ветки и защита пользовательской работы

- Исходный checkout: `<workspace-parent>/DevChat`, ветка `dev`.
- Рабочий checkout hardening: `<workspace-parent>/DevChat-pqs02`, ветка `feature/pqs-02-security-hardening`.
- HEAD обоих: `a1c3ea0d3aaa3517829c142f713f87485f50d1c7`.
- Удалённый dev ранее проверен через `git ls-remote origin refs/heads/dev`: тот же SHA. При остановке сеть повторно не проверялась.
- Исходный checkout содержит 20 modified tracked и 6 untracked пользовательских файлов; staged пуст. Они НЕ переносились в security-ветку.
- Снимок до начала: `<local-temp>/devchat-pqs02-noqqk0v3\workspace-before.json`.
- При подготовке handoff повторно сверены 85 файлов по SHA-256, HEAD и точный porcelain status: полное совпадение, изменённых файлов 0. Это проверка сохранности, не повторный тест приложения.
- Снимок доступен обычному sandbox-пользователю; elevated-процесс ранее не мог читать этот temp-каталог из-за ACL. Не менять ACL.
- Все правки PQS-02 находятся только в sibling worktree. Для его записи требуется разрешённый elevated exec, поскольку writable root — исходный DevChat.

Пересечения с незавершённым пользовательским кодом: `backend/accounts/{serializers,tests,views}.py`, `frontend/{package.json,package-lock.json}`; будущие изменения AGENTS/README/TASK также пересекутся. Пользовательский checkout дополнительно содержит exact-username discovery, ограничения приватности, UI/темы/Glisse и изменения messaging. Clean dev, от которого создана security-ветка, НЕ содержит Glisse и тем; их отсутствие в этой ветке не является удалением пользовательских файлов. Требуется отдельная интеграционная проверка, а не коммит чужих изменений.

## Что уже реализовано, но ещё не принято

### F-01 — WebSocket authorization

`backend/messaging/consumers.py`:
- Свежая загрузка Django SessionStore при проверке, текущий пользователь/is_active, session auth hash и fallback hashes, членство в диалоге.
- Проверка при connect, перед входящим действием и перед чувствительным исходящим событием; положительный результат не кэшируется.
- Серверная периодическая проверка каждые 30 секунд без зависимости от ping.
- Таймер и dispatch синхронизированы asyncio.Lock; revoked выставляется до закрытия; send_json подавляет отправку после отзыва.
- Fail-closed при ошибке/таймауте авторизации; ограниченные ожидания group_add/group_discard; отмена/ожидание фоновой задачи и очистка группы в finally.
- Проверка message + conversation + membership при загрузке сериализуемого сообщения.
- Лимит входящих кадров 20/сек на соединение; отдельный дополнительный тест лимита ещё не написан. Это не глобальный rate limiter.
- Стандартная архитектура Django sessions сохранена.

`backend/messaging/tests_security.py`: WebsocketCommunicator, logout/expiry/password/deactivation/membership без ping; message/edit/delete/reaction/typing/read после logout; входящий typing после logout; отказ авторизации; бюджет 3 SQL-запроса; fanout 12 сокетов × 5 событий и cleanup watcher tasks.

Остаточные точки ревью: конкурентность timer/dispatch в специально управляемой гонке, Redis failure/group cleanup, malformed JSON и reconnect при SECRET_KEY rotation. Channels AuthMiddleware может не поддерживать fallback так же, как новая проверка активного сокета: Django HTTP refresh перед reconnect может быть нужен. Это потенциальный риск, не подтверждённый отдельным тестом. Не объявлять ротацию полностью проверенной.

### F-03/F-04 — Production и инфраструктура

Новый `backend/config/security.py` валидирует deployment_settings:
- production по умолчанию, development только явно; DEBUG в production запрещён;
- сильный обязательный SECRET_KEY, JSON fallback-массив до 2 различных ключей, без вывода значений в ошибках;
- явные ALLOWED_HOSTS, HTTPS CORS/CSRF origins, отсутствие localhost/wildcards в production;
- HTTPS redirect, Secure cookies, HSTS 3600 по умолчанию; preload/subdomains только opt-in с валидацией;
- два Redis URL обязательны в production, rediss/password, разные cache/channel DB, проверка TLS hostname/CA, ограниченные socket timeouts;
- удалённый PostgreSQL требует verify-full и CA; явное loopback-исключение для локального тестирования;
- нет автоматического доверия X-Forwarded-*.

`settings.py` подключает валидатор, dotenv только через явный DJANGO_LOAD_DOTENV, безопасные DB options. InMemory/локальный cache остаются только development. Добавлен синтетический `config.test_settings`, исключающий пользовательский .env. `.env.example` частично обновлён; HSTS и инструкции ещё дописать.

`core.middleware.PrivateAPIMiddleware` задаёт private,no-store и Vary: Cookie для accounts/conversations API, включая ошибки. `scripts/check_production.py` запускает deploy-check с синтетическим полным production-профилем (HSTS 1 год, subdomains/preload). Это не проверка реального deployment и не обещание нулевых warnings для стартового HSTS=3600.

Документировать trusted proxy boundary: при обычном HTTP upstream и SSL redirect возможен цикл, пока ASGI scheme не передаётся доверенным проверенным способом либо TLS не доходит до backend. Не добавлять SECURE_PROXY_SSL_HEADER вслепую.

### F-05 — Invitations и privacy

Добавлены SHA-256 digest высокоэнтропийного invite, expiry новых приглашений 7 дней, revocation, available queryset; регистрация использует digest с select_for_update. Admin больше не показывает код в списке, есть revoke action, безопасный __str__.

Миграция `accounts/0004_invitation_lifecycle.py` аддитивная: nullable unique digest, expires_at/revoked_at, backfill digest, затем default expiry только новых записей. Старые коды и бессрочная валидность сохранены. Plaintext code намеренно пока остаётся — это переходная фаза, а не завершённое digest-only хранение. Не удалять поле и не инвалидировать приглашения без отдельного решения.

Добавлены owner/shared-conversation проверки profile/avatar; generic logging для ошибок удаления аватара. В clean baseline список пользователей ещё шире, чем в пользовательских незакоммиченных изменениях; не терять их при интеграции.

Новая миграция выполнялась только автоматически в изолированной test DB, включая migration regression test. Пользовательская БД не затрагивалась. Production migration drift/план ещё не проверены. Для отката предпочесть откат приложения с сохранением аддитивных колонок; обратная миграция удаляет новые метаданные, не выполнять автоматически.

## Три проваленных теста: причины и внесённые исправления

Единственный завершённый полный прогон: `python -B backend/manage.py test accounts messaging core --settings=config.test_settings --noinput` 67 тестов, примерно 119 секунд, 64 PASS, 3 FAIL.

1. `accounts.tests.ProfileEndpointTests.test_public_profile_only_exposes_safe_fields_to_authenticated_users`: ожидание 200, получен 404. Старая fixture не создавала общий диалог; новая проверка приватности корректно требует членство. В тест добавлен Conversation для разрешённого чтения.
2. `accounts.tests.AvatarManagementTests.test_avatar_upload_replace_read_and_remove`: ожидание 200, получен 404 по той же причине. Добавлен общий Conversation перед чтением аватара другим пользователем.
3. `messaging.tests_security.WebSocketAuthorizationTests.test_outgoing_message_edit_delete_reaction_typing_read_after_logout`: HTTP reaction возвращал 400. При генерации теста PowerShell pipe заменил emoji на `??`, невалидную реакцию. Исправлено на Python escape `"\U0001f44d"` (thumbs-up).

Исправления сохранены, но НЕ перепроверены: последующая команда остановилась на ошибке uv resolver до запуска тестов. Не считать эти три теста PASS. Первые две правки делались после загрузки модуля уже запущенным тестовым процессом, поэтому тот прогон их не учитывал. Fanout тест в завершённом прогоне прошёл: 60 доставок примерно за 1.09 секунды, watcher leaks не обнаружены. Это маленький синтетический тест, не production нагрузочный benchmark.

## F-02 — Зависимости: точное промежуточное состояние

Frontend:
- Next и eslint-config-next закреплены на 16.4.6; React/DOM 19.3.0 сохранены.
- После первого audit (8 findings, включая critical cross-spawn) выполнено целевое обновление cross-spawn и typescript-eslint/@typescript-eslint транзитивных пакетов. Не использовался npm audit fix или массовый major upgrade.
- Последний сохранённый npm audit: 0 vulnerabilities, `.pqs-test/npm-audit.json`.
- Peer ranges Next/React и Glisse 1.0.1 (React >=18) просмотрены; реальная совместимость Glisse/тем НЕ проверена.

Python:
- `.venv`: Python 3.14.5, создана uv 0.11.19, pip отсутствует (uv-managed).
- `requirements.in`: прямые версии Django 5.2.18, DRF 3.18.3, channels[daphne] 4.3.2, Pillow 13.0.0, psycopg[binary] 3.3.6, cors-headers 4.9.0, dotenv 1.2.4; новые channels-redis>=4.3,<5 и redis>=6.4,<8.
- `requirements.txt` уже содержит universal hash lock; он установлен через uv sync --require-hashes --only-binary :all:.
- Однако первоначальный resolver поднял несколько существовавших транзитивных пакетов. Этот lock НЕ финализирован: нужно избежать непрошенных массовых обновлений.
- Сейчас в lock: autobahn 26.11.2, cryptography 51.0.0, pyopenssl 26.5.1, packaging 26.4, sqlparse 0.6.1, txaio 26.11.1, tzdata 2026.6; новые channels-redis 4.3.0, redis 7.4.1. Полный список в lock.
- Исходные версии сохранены в `.pqs-test/original-python-constraints.txt` (сняты read-only из исходного backend/.venv). Например autobahn 26.11.1, cryptography 50.0.2, pyOpenSSL 26.4.0.
- Попытка пересобрать lock с constraints дважды провалилась на universal PyPy/cbor2 split. Текущая строка constraints: `cbor2==6.3.0; implementation_name == "cpython"`. Resolver допускает сочетание с platform_python_implementation=PyPy и конфликтует с autobahn, требующим cbor2 5.9.0 на PyPy.
- Следующий минимальный шаг: заменить marker в ЭТОМ временном constraints на `platform_python_implementation != "PyPy"`, совпадающий с marker зависимости; затем повторить compile. Это ещё НЕ сделано. Не исправлять runtime код ради resolver.
- Последняя неудачная compile не изменила установленное окружение и не запустила следующие тесты.

`scripts/audit_dependencies.py` проверяет OSV querybatch для Python/npm pins, PyPI advisories и соответствие lock SHA-256 upstream files; npm integrity sha512; fail-closed при неполном ответе/ошибке сети. Первоначальная ошибка regex устранена. Последний сохранённый результат `.pqs-test/dependency-audit.json`: 36 Python entries, 395 npm versions, OSV/PyPI findings пусты, hashes verified true. Результат относится к текущему первоначальному lock; после его изменения требуется новый audit.

Команды, использованные ранее (не запускать в режиме остановки):

```powershell
uv pip compile backend/requirements.in --constraint .pqs-test/original-python-constraints.txt --universal --python-version 3.14 --generate-hashes --no-header --quiet --output-file backend/requirements.txt
uv pip sync --python .venv/Scripts/python.exe --require-hashes --only-binary :all: backend/requirements.txt
```

## Изолированная инфраструктура и артефакты

- PostgreSQL 18 binaries: `C:\Program Files\PostgreSQL\18\bin`.
- Только тестовый кластер: `<workspace-parent>/DevChat-pqs02\.pqs-test\pgdata`.
- Повторная elevated status-проверка при handoff: RUNNING, PID 6288, bind 127.0.0.1, port 55432. Обычный sandbox ошибочно сообщал no server running из-за доступа; доверять elevated status. PID может измениться.
- Синтетические DB/user и тестовый пароль определены в `backend/config/test_settings.py`; реальные credentials не используются. База `pqs02_synthetic`, Django test DB `test_pqs02_synthetic`.
- Кластер оставлен работающим для продолжения; не трогать другие postgres процессы. Без удаления данных можно остановить ТОЛЬКО его:

```powershell
& 'C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe' -D '<workspace-parent>/DevChat-pqs02\.pqs-test\pgdata' -m fast -w stop
```
- WSL Ubuntu: пакеты redis-server/redis-tools/libjemalloc2/liblzf1 скачаны apt-get download и распакованы dpkg-deb -x в `/tmp/devchat-pqs02/root`, без установки системной службы. Redis 8.0.5-1. `ldd` требует liblzf из распакованного дерева.
- Redis НЕ запускался; integration profile НЕ прогонялся. Будущий запуск с `LD_LIBRARY_PATH=/tmp/devchat-pqs02/root/usr/lib/x86_64-linux-gnu`, loopback port 56379, persistence disabled, отдельные pid/log файлы. Проверить localhost forwarding из Windows, затем PQS_TEST_REDIS=1 использует DB14 cache и DB15 channels. Не открывать порт публично, не использовать общий Redis.
- `.pqs-test/` добавлен в .gitignore; .venv и node_modules также не коммитить. `.pqs-test/synthetic-password.txt` содержит только тестовый пароль, всё равно не включать в Git.
- UTF-8 PowerShell pipe: перед Python here-string задать `$OutputEncoding = [System.Text.UTF8Encoding]::new()`; иначе кириллица/emoji повреждаются.

## Acceptance: состояние на остановке

- PASS: сохранность исходного дерева (85 SHA-256 + HEAD/status).
- FAIL: последний полный Django run 64/67; исправления трёх причин ещё не проверены.
- PASS в предыдущем прогоне: остальные тесты, включая no-ping revocations, migration preservation, небольшой fanout/query budget.
- PASS ранее: синтетический `scripts/check_production.py` без warnings; это не реальное production окружение и не полный gate после всех правок.
- PASS для текущего промежуточного lock: npm/OSV/PyPI audit, PyPI hashes.
- BLOCKED до исправления resolver constraints: финальный минимальный Python lock.
- NOT RUN: повтор тестов после исправлений, Redis integration, итоговый migration drift, frontend tests/lint/build, browser/UI Glisse/themes, повторяемая установка Windows/Linux, remote CI.
- NOT IMPLEMENTED: F-06 GitHub Actions workflow; F-07 SECURITY.md и docs/security/*, обновления AGENTS/README/TASK. Скрипты аудита/production уже есть, workflow ещё нет.
- NOT VERIFIED: реальные CDN/reverse proxy/hosting/KMS/Redis/PostgreSQL TLS/backups/WAL, retention, logs production, TLS/PQC. Не объявлять production ready.

## Точный порядок продолжения после нового разрешения

1. Прочитать этот handoff и исходный PQS-02; проверить только HEAD/status обоих worktrees, не повторять PQS-01. Не переносить пользовательские правки. Сверить snapshot при необходимости.
2. Исправить только marker constraints, получить минимальный hashed lock, установить его в isolated .venv. Сверить версии/uv pip check; аудит повторить только для финального lock. Не менять пакеты без причины, advisories объяснять.
3. Запустить сначала только три исправленных теста по полным dotted names выше с `--settings=config.test_settings --noinput`. Затем один полный accounts/messaging/core run при успехе. Не использовать реальные .env/DB. Добавочные проверки только для выявленной неопределённости F-01 (rotation/race/failure), без новых функций.
4. Запустить изолированный Redis и соответствующий тестовый профиль; проверить shared cache/channel layer и cleanup. Проверить migration drift через `makemigrations --check --dry-run --settings=config.test_settings`. Не применять миграцию к пользовательской БД.
5. В frontend security worktree выполнить `npm test`, `npm run lint`, `npm run build`. Воспроизводимость npm ci и Python hash install проверить в новых изолированных Windows/Linux окружениях, не заменять исходные зависимости.
6. Отдельно подготовить временный integration overlay исходного пользовательского дерева и security-патча. Конфликтующие файлы перечислены выше. Допустим read-only `git merge-file -p` для трёхстороннего сравнения dirty/base/security; результат сохранять только в overlay и вручную разрешать. Не делать git apply/checkout/stage в исходном дереве. Glisse/themes сохранить, обновить только версии/lock overlay и прогнать соответствующие frontend/backend тесты. Не включать пользовательские изменения в security commit.
7. Завершить только уже заказанный F-06: workflow с contents:read, persist-credentials:false, без pull_request_target, synthetic PostgreSQL/Redis, frontend test/lint/build, backend/migration/deploy/lock/audit checks, Windows/Linux install. Ранее проверенные SHA: checkout v4.2.2 `11bd71901bbe5b1630ceea73d27597364c9af683`; setup-node v4.4.0 `49933ea5288caeca8642d1e84afbd3f7d6820020`; setup-python v5.6.0 `a26af69be951a213d495a4c3e4e4022e16d87065`. Python 3.14; Node 24. Не путать локальную проверку YAML с remote CI PASS.
8. Завершить F-07: SECURITY.md, docs/security/{crypto-inventory,pqc-roadmap,threat-model,pqs-02-hardening-review,deployment-checklist}.md; точечно AGENTS/README/TASK. Описать proxy trust, секреты/fallback removal, HSTS rollout, Redis/Postgres TLS, invite migration/rollback, retention/soft delete/backups/WAL; не обещать E2EE/PQC. Документировать существующие пробелы, не реализовывать новые системы хранения/шифрования.
9. Составить итоговую матрицу PASS/FAIL/BLOCKED/NOT RUN и release blockers, проверить diff/secrets/generated files и сохранность оригинала. Commit/PR/push только по новому разрешению после текущего запрета, никаких merge/release.

Официальные источники, уже использованные (не повторять общий аудит):
- https://nextjs.org/blog/november-2026-security-release
- https://github.com/vercel/next.js/releases/tag/v16.4.6
- https://github.com/advisories/GHSA-ghv9-86vm-4v8m (cross-spawn)
- https://github.com/advisories/GHSA-c859-jr93-m5j4 (minimatch)
- https://osv.dev/docs/ (API)
- Django 5.2 cache/settings/auth docs и channels_redis README; установленная Next 16 документация `frontend/node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md`.
- PQS-01 ранее опирался на NIST IR 8547, IETF RFC 10024 и NSA update 02.12.2026; точные официальные страницы/редакции для будущих ссылок восстановить из предыдущего отчёта, не придумывать URL/содержание по этому краткому указателю.

## Инвентаризация файлов (не выполнена)

Автоматическое добавление `git status`, списка untracked и SHA-256 собственных правок не состоялось: команда записи handoff была отклонена до выполнения, затем исчерпан лимит Codex. Не считать эти сведения полученными. В начале следующей сессии выполнить в изолированном worktree `git status --short`, `git diff --name-only`, `git ls-files --others --exclude-standard`, при необходимости собрать SHA-256 изменённых файлов без вывода содержимого секретов.

## Возобновление 04.12.2026 — Stage 0

Пользователь поручил продолжить; commit/push/PR разрешены только после acceptance gate, merge/release запрещены. Восстановленный handoff прочитан. HEAD обоих worktrees прежний; исходный status по-прежнему 20 modified + 6 untracked. Security-правки сохранены unstaged. Исправлен только временный constraint marker cbor2; выполняется финализация lock.

## 04.12 — F-02/три исправления/frontend baseline

Минимальный universal hash lock успешно пересобран после исправления cbor2 marker; исходные 7 транзитивных версий восстановлены, uv sync/check PASS. OSV/PyPI/hash audit финального lock PASS. Три ранее упавших теста теперь PASS (3/3, 6.14s). Frontend clean security baseline: test 4/4, lint PASS, Next 16.4.6 production build PASS. Glisse overlay пока NOT RUN. Следом полный backend и Redis profile.

## 04.12 — F-01 baseline и config review

Полный baseline backend: 67/67 PASS (175.477s), fanout 1.44s без watcher leaks. Добавлены targeted race/rotation/cleanup-failure regressions; ещё требуют запуска. Исправлены Redis normalized DB separation (credentials/leading zero не обходят проверку), socket timeouts channels, dotenv default false и повреждённый BOM .env.example. Это уточнение существующих F-01/F-03/F-04, не расширение scope.

## 04.12 — F-06/F-07 и acceptance evidence

Создан .github/workflows/security.yml; F-07 SECURITY.md и пять docs/security файлов, README/TASK/AGENTS обновлены. Messaging/core18/18, drift, deploy PASS; full Redis/PostgreSQL70/70 PASS. Windows34/Linux33 hash-install и lock checks PASS. Fresh npm ci lock unchanged +4 tests/lint/build PASS. Overlay Glisse/themes8 tests/lint/build/audit0 PASS; overlay backend ещё выполняется. Remote CI NOT RUN до разрешённой публикации после локального gate.

## 04.12 — overlay acceptance

Overlay backend75/75 PASS (252.763s), Glisse/themes frontend8/8/lint/build/audit0 PASS. Исходный snapshot повторно:85 SHA-256 совпали, status/HEAD совпали. Actionlint1.7.12 checksum verified обнаружил YAML quoting colon в pip --only-binary; run command заключена в quotes, выполняется повторная static validation. Ни commit, ни push/PR ещё не выполнялись.

## 04.12 — LOCAL ACCEPTANCE GATE PASS перед commit

- Backend clean baseline67/67, focused18/18, final Redis/PostgreSQL70/70; isolated user overlay75/75.
- Clean frontend4/4 + lint/build; fresh npm ci lock unchanged и повтор4/4/lint/build. Overlay Glisse/themes8/8/lint/build/npm audit0.
- Windows CPython3.14.5 fresh hash/wheel install34 packages; Linux CPython3.14.4 —33 packages; dependency/lock checks PASS.
- OSV/PyPI/hash и npm audit PASS для финального lock. Production synthetic/deploy и migrations drift PASS.
- Actionlint1.7.12 checksum verified PASS, diff --check PASS, Python AST/doc links/pattern scan PASS. Source preservation85 hashes +status/HEAD PASS.
- Документы F-07 и workflow F-06 завершены. Никаких активных локальных FAIL/BLOCKED. Реальный deployment/browser/external checklist остаётся NOT RUN; это не blocker публикации PR, но blocker production readiness.
- Commit/push/PR ещё не выполнены на момент этой записи. Пользователь прямо разрешил их после gate; merge/release по-прежнему запрещены. Исходный DevChat не менять.
- Dedicated PostgreSQL и Linux Redis пока работают; остановить только их после завершения, без удаления данных. Linux Redis supervisor session77780 останавливается созданием .pqs-test/linux/stop-redis; PG exact path выше.

### Полный собственный file inventory перед фиксацией

```text
.github/workflows/security.yml
.gitignore
AGENTS.md
README.md
SECURITY.md
TASK.md
backend/.env.example
backend/accounts/admin.py
backend/accounts/migrations/0004_invitation_lifecycle.py
backend/accounts/models.py
backend/accounts/serializers.py
backend/accounts/tests.py
backend/accounts/tests_security.py
backend/accounts/views.py
backend/config/security.py
backend/config/settings.py
backend/config/test_settings.py
backend/core/middleware.py
backend/core/tests_security.py
backend/messaging/consumers.py
backend/messaging/tests_security.py
backend/requirements.in
backend/requirements.txt
docs/security/crypto-inventory.md
docs/security/deployment-checklist.md
docs/security/pqc-roadmap.md
docs/security/pqs-02-hardening-review.md
docs/security/threat-model.md
frontend/package-lock.json
frontend/package.json
handoff.md
scripts/audit_dependencies.py
scripts/check_lockfiles.py
scripts/check_production.py
```

## 04.12 — публикация после local gate

Создан и опубликован commit d1fd1cf1b481fd8703395648fd90c84b6c419e28 (34 собственных файла). PR https://github.com/count-rzy/DevChat/pull/2 открыт в dev; dev остался a1c3ea0d3aaa3517829c142f713f87485f50d1c7. Merge/release не выполнялись. Remote Security acceptance выполняется: push run47413488266, pull_request run47413546757. На первой проверке frontend/advisories/Linux hash jobs PASS, backend/Windows ещё in_progress. Окончательный outcome ещё не объявляется.

## 04.12 — Remote acceptance PASS и финальная передача

- Code commit d1fd1cf1b481fd8703395648fd90c84b6c419e28 опубликован. Remote push workflow47413488266 SUCCESS, все5 jobs PASS: backend, frontend, advisories, Windows/Linux hash installs.
- PR https://github.com/count-rzy/DevChat/pull/2 открыт в dev. Исходный dev не изменён. Pull_request run47413546757 стартовал отдельно; итоговые проверки документационного follow-up смотреть в PR Checks по текущему head SHA (git rev-parse HEAD). Code scope после d1fd1cf не расширяется.
- Этот docs-only follow-up обновляет handoff/review/TASK результатами. В нём нет runtime правок; после публикации проверить Actions на его SHA и оставить PR без merge/release.
- Dedicated PostgreSQL pgdata (port55432) корректно остановлен pg_ctl fast; Linux Redis56379 остановлен supervisor через stop-redis, session77780 завершилась0. Данные/lock evidence/.pqs-test сохранены. Реальная DB/Redis не затронуты.
- Локальная и remote code приёмка завершены. Продолжать код/аудит с нуля не требуется. Остатки: review PR разработчиком, отдельное совмещение его незакоммиченных changes, real deployment checklist и browser/device QA. E2EE/PQC не реализованы. Plaintext invite codes остаются переходным ограничением.
- Для возможного нового поручения использовать docs/security/pqs-02-hardening-review.md и deployment-checklist.md. AGENTS не включать в main. Не merge/release без отдельного разрешения.

## 05.12 — итог: PQS-02 готов к review, без merge/release

Проверен документационный head cef17fd60b97e01726f1465b7af43ff160900f59: push run47413836637 и PR run47413845750 завершили все5 jobs SUCCESS. PR2 open, merged=false, mergeable=true; base dev по-прежнему a1c3ea0d3aaa3517829c142f713f87485f50d1c7. Последующий commit этого handoff содержит только запись результата, runtime неизменён; актуальный head смотреть git rev-parse HEAD и PR Checks.

Финальная проверка сохранности исходного DevChat:85/85 SHA-256, точный status и HEAD совпали со snapshot. Security worktree перед этим итоговым обновлением чист. Тестовый PostgreSQL остановлен (pg_ctl no server running — ожидаемый exit1), Redis supervisor завершён0; данные не удалены. Два runtime additions — channels-redis/redis; новых frontend libraries нет, Glisse/themes сохранены и проверены только в isolated overlay, не присвоены security commit.

Не продолжать аудит/реализацию без нового задания. Остатки находятся за границами закрытого code gate: review PR, отдельная интеграция пользовательского dirty кода, реальные browser/device и deployment проверки из checklist. Никакого E2EE/PQC, merge или release не выполнено. Подробный отчёт: docs/security/pqs-02-hardening-review.md.


## 2026-12-05 Final integration - Stage 1

Source dev HEAD a1c3ea0d3aaa3517829c142f713f87485f50d1c7, 20 modified +6 untracked. PR #2 open/mergeable, security HEAD c9d139d8c451ad6b05729dba7023130e8a628ad8. Push run47414297475 and PR run47414306392 each 5/5 success, verified live. dev/main branch API protected=false; protection endpoints403 (connector permission). No remote settings changed.

Local integration branch integration/pqs-02-final-20261205 created from security HEAD without commits/staging/merge. Worktree: <local-temp>/DevChat-pqs02-final-20261205

85 source file SHA-256 snapshot and 26 changed/new file backups stored only in integration .pqs-test/. Three-way conflicts resolved preserving exact discovery, privacy, user tests, Glisse and themes; security invite digest/expiry and safe logging retained. UI app files copied unchanged. CI pull_request now targets dev and main; push includes integration branch. Tests/audits pending, no acceptance claim yet. Original source application files untouched.


## 2026-12-05 Final integration - Stage 2

Targeted review completed: security-only PR2 still lists active users in public_profiles; do not deploy PR2 alone. Integration keeps username__iexact, <=2 ambiguous detection, auth and account/IP limits, owner/shared-conversation profile/avatar gates and discovery grant on new conversations. Existing message HTTP/WS behavior retained. Invite available()/digest enforced both before and within transaction; additive 0004 is the only new migration. WS fresh session authorization, revocation serialization, timer and bounded cleanup retained. No new schema/design/crypto work. Legacy plaintext invites and concurrent case-equivalent registration race remain documented limitations.

Local lock check34 versions and synthetic production deploy check PASS. Live OSV/PyPI/hash audit PASS:36 Python entries/396 npm versions, zero findings. Fresh npm ci completed343 packages. Full Redis/PostgreSQL suite and frontend gates running. Added three integration privacy regressions (directory query variants, grant/profile separation and expiry, shared IP limit), pending targeted run. CI now targets main PR and rejects tracked root AGENTS.md there; five existing check names preserved.


## 2026-12-05 Final integration - Stage 3

Fresh npm ci PASS; frontend8/8, lint PASS, Next16.4.6 build PASS, npm audit0. Initial sandbox build could not fetch existing Google Fonts; network-enabled retry PASS with unchanged UI. npm ls exits0 with Glisse1.0.1/React19.3.0; optional sharp-wasm32/emnapi are reported extraneous, no invalid direct dependencies. Python uv pip check34 packages and exact lock check PASS. Actionlint1.7.12 and git diff --check PASS. Source preservation85/85 SHA-256 PASS before TASK update. Six unchanged frontend files had checkout-only CRLF differences; copied original bytes, all frontend app/tests files now byte-identical to source. Synthetic PG first startup omitted historical CLI port; corrected to explicit127.0.0.1:55432. Redis56379 PONG. Full backend still running; additional privacy suite pending.


## 2026-12-05 Final integration - Stage 4

Full Redis/PostgreSQL75/75 PASS(189.297s), plus separate3/3 new privacy tests PASS(1.995s). Synthetic migration plan PASS; migrate --check exit1 on deliberately unmigrated synthetic base (expected, not applied-state PASS). No real DB accessed/migrated. Integration review report, README/threat-model/review/TASK updated; original TASK only appended. Five required check names and serial merge/deployment fence documented. No commits/staging/push/PR/merge. Next: stop only dedicated synthetic services, final preservation/diff checks.


## 2026-12-05 Final integration - Stage 5 COMPLETE (local)

Локальные gates завершены:75 backend +3 отдельные privacy checks,8 frontend, lint/build/audits/locks/deploy/drift/actionlint/diff PASS. PG55432 и Redis56379 корректно остановлены, данные сохранены. Source84/84 остальных файла unchanged; оригинальный TASK сохранён целиком и дополнен. UI23/23 byte-identical. Manifest/lock после install/build/audit не изменены. Original HEAD a1c3ea0, integration HEAD c9d139d, index обоих пуст. Security worktree/PR2 не редактировались; финальный PR refresh open/merged=false/mergeable=true.

Работа integration находится UNSTAGED/UNTRACKED на integration/pqs-02-final-20261205 в <local-temp>/DevChat-pqs02-final-20261205. Сохранить до очистки Temp. Итоговый report/список файлов/5 required checks/порядок merge: docs/security/pqs-02-final-integration.md в этом worktree. В исходнике обновлены только TASK.md и этот handoff.md. Новых dependencies относительно security HEAD нет.

Остатки: developer review/commit/push/integration PR5 remote checks, branch protection, отдельное разрешение на merge, browser/device/real deployment. PR2 отдельно содержит directory — нельзя развёртывать промежуточный dev. Main не трогали. Никаких staging/commit/push/merge/release/E2EE/PQC, реальной DB migration не выполнялось.


## 2026-12-05 Atomic Integration — подготовка публикации

Пользователь явно разрешил staging/commit/push интеграционных изменений и update существующего PR #2; это разовое разрешение заменяет запрет этих действий в AGENTS для текущей задачи. Merge/release/main/E2EE запрещены. Worktree перенесён из Temp в постоянный соседний DevChat-integration-pqs02; исходный dirty DevChat не переключался. Проверено source84/84 unchanged + TASK append и UI23/23 byte-identical; accepted application files не менялись. Локальные gates не повторялись. Создан локальный .pqs-test/atomic-before.json с inventory/status; он не публикуется.

Remote feature HEAD и local parent c9d139d8c451ad6b05729dba7023130e8a628ad8; dev a1c3ea0d3aaa3517829c142f713f87485f50d1c7, main ca8324899d0f4ff9b3a2e2ff6adb29729b634b70. Новый integration commit — прямой descendant security HEAD; push только обычный fast-forward HEAD:feature/pqs-02-security-hardening. Один PR #2 → dev содержит hardening+Glisse/themes+exact discovery+privacy. Старый двухэтапный merge plan заменён атомарным. Инструкция branch protection: docs/security/dev-branch-protection.md; remote settings не меняются.

Точный опубликованный SHA и состояние всех5 remote jobs: https://github.com/count-rzy/DevChat/pull/2/checks. На момент подготовки коммита они ещё не запускались; после push проверить SHA и полный pull_request run. Итог после CI сохраняется в handoff исходного checkout и локальном evidence; не выдавать прежний security-only CI за интеграционный PASS.


Atomic publication note: staged whitespace check выявил пустую последнюю строку в двух ранее untracked файлах theme.mjs/theme.test.mjs. Удалены только лишние EOF newline в integration, исходник сохранён. Содержимое JS без trailing whitespace совпадает с accepted files; повторный runtime gate не требуется.


## LIC-01 — Stage 1, 2026-12-05

Work only in permanent DevChat-integration-pqs02 from2a4630763586ab4e8b5e5038528ab02e88af1b0c. Source dirty worktree read-only, snapshot/status/head saved locally. User authorizes LIC-01 commit/push only after successful local gate; merge/main/release/visibility changes forbidden. Registry lock inventory:396 unique npm versions,36 Python pin entries, Glisse1.0.1 MIT. Copyleft candidates include sharp/libvips LGPL, MPL tooling and psycopg; examine use and distribution, do not replace packages. Audit official archive licenses, assets, font versions and repository history before claiming licensing clearance.


## LIC-01 — Stage 2: audit and implementation

Owner confirmed branding publication rights and count-rzy/Suren Ayvazyan identities/rights.396 npm versions/400 lock paths and36 Python pins audited from hash-verified official archives.375 legal/reference documents retained; metadata-only declarations and native binary redistribution remain explicitly documented release limitations, not unexplained source incompatibilities. Fonts Geist1.800/Mono1.701 OFL;6 template resources match create-next-app16.4.3; Glisse1.0.1 MIT Kelvin Zhang notice retained. LGPL Psycopg/sharp/libvips, MPL axe-core/cairo and separate Redis8.0.5 AGPL/RSAL/SSPL options analysed. BSD libimagequant2.4.1 fork identified, no blanket GPL conflict claim.

LICENSE/THIRD_PARTY_NOTICES/inventory/review/README/AGENTS/TASK prepared. Only UI change localized copyright in existing auth/chat footers; no CSS. Own package/lock UNLICENSED/private:true, runtime graph unchanged. Frontend8/8/lint/build PASS. Ignored isolated fontTools/Brotli used only for font audit. Next final UTF-8/hash/link/source/secret gate, conditional authorized commit/push and remote5 checks. No dirty-source edits/merge/main/release/visibility/E2EE.


## LIC-01 — Stage 3 LOCAL SOURCE-PUBLICATION GATE PASS

UTF-8 strict decode,375 content hashes, notices links and inventory432-component coverage PASS. npm package/lock differ from2a46307 only in own license:UNLICENSED; private:true preserved, entire dependency graph/pins/integrity unchanged. Python requirements unchanged, no backend changes. Original dirty worktree status/head and tracked hashes unchanged; original frontend untracked snapshots unchanged. Source-only legal scope PASS with explicitly documented binary/native packaging blockers and owner confirmations; no dependency replacement. Frontend8/8/lint/build PASS from Stage2; not rerun again. Publish scan/staging/commit remain next; user permits exact LIC-01 commit after local gate, fast-forward existing PR2 only. All5 remote jobs required on new SHA; prior CI is historical. Merge/main/force/release/visibility/E2EE forbidden.


## LIC-01 — Stage 4: ready to commit/push

Final publish scan PASS on388 explicit files: LICENSE/notices/review/inventory375 text corpus and narrow UI/docs/metadata changes only. UTF-8/hash/link checks PASS after21 original texts had only trailing whitespace normalized (words unchanged, originals preserved locally). No local credential match, credential pattern, conflict marker, secret/data/build artifacts; source dirty status/head/hashes unchanged. Local source-publication gate PASS; documented native/binary release blockers not waived. User-authorized exact commit: legal: introduce proprietary license and third-party notices (LIC-01), parent2a46307, ordinary fast-forward to existing security branch/PR2. No force/merge/main/release/visibility/E2EE. Remote5 CI pending new SHA; final outcome will be linked in PR2 and saved in ignored local final handoff to keep a single requested commit.

## E2EE-00 — Stage 1 / 2026-12-05

PR #2 merged; actual remote dev and isolated branch base: 9f2e094c147ac35b7661d4102b38c59f2c66f373. Permanent worktree DevChat-e2ee00, branch feature/e2ee-00-architecture. Original dirty checkout is read-only; HEAD/status/file hashes captured locally outside publication. Read current instructions, task/history/security baseline and messaging models/serializers. Current Message.content/reply previews/reactions are plaintext; no E2EE or PWA implementation is claimed. Scope: architecture documents only, preserving runtime/UI/dependencies/schema/data. User explicitly authorizes documentation commit/push/PR after acceptance; no merge/main/release/deployment. Research exact implementation versions, browser support, audits and proprietary-license fit before selecting a protocol.

## E2EE-00 — Stage 2: evidence and selection

Official release/tag/package/license evidence checked 2026-12-05: libsignal v0.109.1 (AGPL-3.0-only, Node native bridge, external use unsupported); Matrix crypto WASM v19.1.0 (Apache-2.0), locked vodozemac0.11.2 versus independent latest0.12.0 (Apache-2.0); OpenMLS0.9.0 (MIT). Signal PQXDH rev3 / Double Ratchet rev4 includes SPQR/Triple Ratchet. Primary research target Signal PQXDH+Triple Ratchet; production selection BLOCKED on supported browser artifact, distribution rights, mobile validation and adapter review. Matrix Olm/WASM is conditional classical reserve only, not approved fallback; Matrix Megolm room defaults do not inherit Olm PCS. Existing LIC-01 container/native redistribution blockers remain. No packages installed or source changed. Next: architectural contracts and staged test/implementation gates, without cryptographic construction or schema changes.

## E2EE-00 — Stage 3: architecture draft complete

12 requested docs plus README navigation/TASK prepared. Crypto streams fit current unique Conversation pair additively, without schema mutation. Existing Django auth/membership, exact discovery/privacy, Glisse/themes unchanged. Defined opaque envelopes/encrypted operations/metadata, durable atomic state/outbox, strict peer verification/loss/legacy handling, mobile/PWA/one-VPS boundaries and E2EE-01–07 gates. Implementation selection BLOCKED; no own crypto/fallback. Next document/source acceptance, then explicitly authorized docs commit/push/PR to dev only. No runtime tests claimed.

## E2EE-00 — Stage 4: documentation acceptance PASS

15 Markdown files strict UTF-8;55 local documentation links, whitespace/conflict/credential-pattern/scope checks PASS. Original dirty source HEAD/status/all86 file hashes unchanged, including user untracked files. Only12 requested docs + README/TASK/handoff changed; all application/dependency/schema/workflow files unchanged. Runtime/frontend/backend/PQS/LIC checks not repeated for Markdown-only change. Remote dev still9f2e094, main stillca832489; no feature remote exists yet. Architecture gate complete, implementation BLOCKED B1–B5 documented in ADR. User authorizes exact docs: design mobile-first E2EE architecture (E2EE-00) commit, ordinary feature push and PR→dev after this gate. No merge/main/release/deployment. PR checks after publication are new evidence, not crypto/mobile validation; publication SHA/PR/CI outcome will be recorded in PR and ignored local final handoff, without rewriting the docs commit.

## MAINT-01 — Stage1 / 2026-12-05

PR #3 confirmed merged; actual remote dev d7b343f97d597cc9037d113929ff4e8e259a5d19. Permanent DevChat-maint01 / feature/maint-01-next-upgrade from exact dev. Original dirty checkout untouched. Private filesystem backup88 files including env/media, verified Git bundle, binary patches and SHA256 manifest saved outside publication. Read-only custom pg_dump57995 bytes/135 TOC entries verified by pg_restore list/hash; isolated restore NOT RUN. Source-vs-dev inventory retained locally. Do not overwrite newer security/legal changes with stale files. Next16.5.0 stable and December15 upcoming security release verified from official sources. Scope only next/eslint-config-next + necessary transitive closure, legal inventory/notices and docs. No E2EE/design/user migrations/main/merge/release.

## MAINT-01 — Stage2: synchronized worktree and controlled upgrade

Source-vs-dev comparison:16 dirty/untracked application files match after CRLF/EOF normalization; remaining code differences are newer invitation-digest/logging hardening and LIC footer/translations already on dev. Local docs/metadata/old handoff preserved byte-for-byte in private backup; no stale overlay. New permanent worktree has ignored env/media copies and independent hash-pinned Python venv. Original env/media/DB untouched; database archive hash/TOC verified, full isolated restore not run. Read-only Django check PASS; accounts.0004_invitation_lifecycle is unapplied in user DB, deliberately NOT applied. Thus backend DB compatibility remains a separate owner migration decision, not claimed ready.

Next/eslint-config-next pinned16.5.0; React19.3.0/Glisse1.0.1/ESLint/Python unchanged. Next requires sharp0.35.6→libvips1.3.5, semver>=7.8.6, SWC/helpers/env/plugin and safe-image0.0.5 packages; no unrelated version churn. npm ci PASS; frontend8/8, lint, production build PASS; npm audit0. Installed version docs read (16.5 directory layout changed to dist/docs/app). Delta-only official archive/license audit and fixture Edge Glisse/hydration smoke in progress. December15 release is upcoming;16.5.0 is preparation, not that security patch.

## MAINT-01 — Stage3: tests/license delta

Frontend8/8/lint/build/npm audit0 PASS. Headless installed Edge production login fixture30 theme/glass/language/desktop+mobile cases PASS/pageerrors0; no real backend/data/physical-device/chat QA.11 WOFF2 hashes unchanged. Official archives for52 changed npm versions SRI-verified; inventory408 npm/412 paths +36 Python pins,388 texts. Added safe-image vendor notices including MPL-2.0 avif-parse2.1.0; existing LGPL/native redistribution gates retained, source/lock publication analysed separately. Historical legal texts preserved, canonical LF hashes account for Windows autocrlf. README/TASK/maintenance review/LIC follow-up updated, including official December15 upcoming patch task. Next final source/secret/link/hash/scope gate, then user-authorized commit/push/PR to dev.

## MAINT-01 — Stage4: local acceptance PASS

22 publish files,776 local links, UTF-8/legal canonical hashes/lock coverage/limited transitive diff/credential scan/whitespace PASS. Original88 source+backup files and original HEAD/status unchanged. Actual custom dump restored successfully into separate PostgreSQL18 cluster; cluster stopped, no original DB mutation. Windows captured-pipe hang in first isolated-check attempt corrected with DEVNULL handles; final restore PASS. Existing user accounts.0004 remains pending, separate owner approval; backend deployment readiness not claimed. React/Glisse/app code/CSS/models/Python/workflows unchanged. New env requires development/dotenv flags in launching process, as already documented.

User-authorized commit/push/new PR→dev may proceed after this gate, without merge/main/release. Exact published SHA/PR and remote5 CI will be recorded in PR and ignored local final handoff to preserve one maintenance commit. December15 follow-up remains unchecked;16.5.0 is not the future security patch.

## MAINT-02 — 2026-12-06: workspace, backup and isolated smoke ready

Fetched remote dev is `63982fb5a136a3ba1b413c69db38f66da8eb9561`; permanent `DevChat-maint01` now uses `maintenance/maint-02` from that commit. No merge/main/release. Original dirty checkout remains on its previous branch/HEAD/status; all88 preserved files and old backup hashes match. PR #4 merged and post-merge CI5/5 PASS are the user's supplied starting evidence; previous audits/full suites were not repeated.

Workspace `.env`/media remain unchanged; original env values are preserved, with the existing explicit development/dotenv flags in this worktree. Old custom PostgreSQL archive hash/TOC verified and restored into a separate local cluster: all public-table rows match current user data after UTC-normalized comparison. Fresh backup also fully restored and matched every table. Private evidence, env/media copy, dump/hash, before-data fingerprints and restore receipts are in ignored `.pqs-test/maint02/`; do not commit or upload this directory.

Django system check and `makemigrations --check --dry-run` PASS. Initial `migrate --plan` listed only `accounts.0004_invitation_lifecycle`: three additive nullable fields, SHA-256 invite digest backfill, then a default for future invitations. Restored-copy rehearsal PASS: all legacy rows unchanged; digest matches code, legacy expiry/revocation remain NULL. Owner separately approved application in this chat. Immediately before application, the backup hash and every user-data fingerprint were revalidated. Specific migration then applied successfully to the user DB; all legacy rows/fields in all16 public tables preserved, except the expected additional migration record/new invite fields. Invite digests validated, legacy expiry/revocation remain NULL, `.env`/media unchanged. Post-migration system check and `migrate --check` PASS; plan reports no pending operations. Receipt is private `user-migration-receipt.json`. Live database was never replaced with a restored copy.

Actual isolated smoke PASS: synthetic PostgreSQL18 database, Daphne:58002, Next16.5 development server:53002, installed headless Edge158.0.4370.61. Both EN/RU users logged in via real UI; message POST201, peer WebSocket receipt and persistence after reload passed; anonymous conversations401 and login without CSRF403 passed, pageErrors0. No API fixtures/interception or user data used. Dedicated cluster and application processes stopped; retained synthetic databases are private. First browser attempt hit an ambiguous preview/history selector; corrected selector passed on a fresh synthetic DB. The CLI-generated Next upgrade-reminder block in frontend/AGENTS.md was removed after stopping Next, restoring its original content. No application/design/dependency changes.

Русский: синхронизация, сохранность `.env`/media/исходного dirty checkout, старый и свежий backup, репетиция миграции и реальный EN/RU smoke на синтетических данных завершены. После отдельного разрешения пользовательская миграция применена, все прежние данные сохранены, неприменённых миграций нет. Branch protection отложена для владельца, настройки не менялись. Физические устройства/production не проверялись. TASK обновлён; README не требует изменений, архитектура/setup/API не менялись. Пользователь разрешил docs-only commit/PR в dev; секреты и backup остаются локально, merge/release запрещены.

## MOB-01 — 2026-12-06: mobile-first implementation and acceptance

PR #5 was checked live and remained open/unmerged when this task started. No merge attempted. Clean permanent `DevChat-maint01` switched to the explicitly requested `feature/mob-01-mobile-first` from fetched remote dev `63982fb5a136a3ba1b413c69db38f66da8eb9561`; MAINT-02 completion remains recorded in PR #5. Its separately approved user migration is already applied. MOB-01 only reads preservation fingerprints, never migrates/mutates user data. Original dirty checkout88 files/HEAD/status, worktree `.env`/media and user DB match the previous preservation evidence.

Implemented narrow-screen full-screen list/chat with native History API, Back/Forward/deep link, memory-only per-chat drafts/history/scroll, desktop master/detail retained. Multiline composer uses dynamic/visual viewport and safe-area handling; authentication/forms scroll at320px, touch controls have44px targets, long press cancels on movement/scroll, and explicit action buttons support keyboard/screen readers. Pagination anchors history and ID upserts prevent duplicates; incoming content does not force a reader away from older history. User text is not added to persistent browser storage.

Reconnect closes stale/background/offline sockets, rechecks session identity on resume, reconciles multi-page gaps, reconnects with bounded jitter/backoff, and retains heartbeat/foreground HTTP fallback. Queued repeat resume/sync prevents quick lifecycle transitions from dropping a refresh; fresh WS updates received during HTTP reconciliation take precedence. Offline disables send but preserves the in-page draft; there is no durable outbox or automatic retry of sends. Full/Balanced/Reduced, Midnight/Crystal/System and Glisse1.0.1 retained. Accessibility media preferences select a cheaper effective rendering path while preserving the saved choice.

Local acceptance PASS: tests10/10, lint and production build;84/84 viewport/language/theme cases on Chromium151.0.7922.34, Firefox159.0 and WebKit27.2, pageErrors0. Separate same-build core regressions PASS on all3: touch reply/reaction/edit/delete, Back/Forward/deep-link login, per-chat draft/list/history scroll, pagination anchor, peer realtime, offline gap61 with unique message IDs, background/pageshow auth+history recovery, keyboard-sized viewport and no new persistent plaintext cache/Service Worker. System and all3 effect levels passed; Chromium media emulation verified reduced-transparency, all engines verified reduced-motion without losing saved Full choice. Source/build hashes bind the two browser scopes. Dedicated synthetic/application services stopped, data retained privately.

Browser tooling and synthetic PostgreSQL databases are private under `.pqs-test/mob01/`; no runtime dependencies added. Test runner is `frontend/tools/mobile-browser-regression.mjs`, guarded fixture builder is `scripts/mob01_browser_fixture.py`; neither reads developer dotenv. Evidence: `core-results.json`, `browser-results.json`, build/preservation receipts and mobile/desktop/login/settings screenshots. The test runner supports separate `MOB_ONLY_CORE=1` / `MOB_MATRIX_ONLY=1` scopes; absent flags run both. Browser checks use the production build, real HTTP/WS and synthetic accounts, without API response fixtures. Initial failures led to fixes for Back initialization/manual scroll restoration,320px login selectors, lost resume during active sync, and composer resizing/autoscroll during long press; final scopes passed after fixes.

Русский: mobile-first реализован, local acceptance закрыт. Проверки не равны physical-device QA: реальные Android/iOS клавиатуры, notch/safe-area, native edge Back, OS sleep/tab discard и Wi-Fi/cellular handoff отложены. In-memory черновики/прокрутка не переживают reload/выгрузку вкладки. Branch protection остаётся owner-only deferred. Backend/models, runtime manifests/locks, license и пользовательские данные не менялись; E2EE, Service Worker, push, merge/release/main не выполнялись. README/TASK/mobile-first обновлены. Пользователь разрешил точный feature commit/push/PR→dev после этого local gate; опубликованный SHA, PR и все5 remote CI jobs фиксируются в PR/private final receipt, без утверждений о ещё не созданном SHA. PR #5 повторно проверен: всё ещё open/unmerged; при последующем merge владельцем проверить пересечение документации MAINT-02/MOB-01.

## MOB-01 ? PR #6 branch synchronization / 2026-12-06

PR #5 is now merged into dev (`96ea40c`). At the owner's explicit request, current `origin/dev` was merged into `feature/mob-01-mobile-first`, preserving the complete MAINT-02 and MOB-01 records above. Earlier statements that PR #5 was open describe the original MOB-01 acceptance only. Application code and dependencies are unchanged by this synchronization. Branch protection and physical-device QA remain deferred. PR #6 remains open; no PR merge, main change or release is authorized. New commit CI is verified separately after publication.
## MOB-02 — local visual overhaul / 2026-12-06

PR #6 confirmed merged; new `feature/mob-02-visual-overhaul` from exact fetched dev `671155d9b146316b7c815a139fe3fd9186d458e6`. Original dirty checkout is not used or changed. No staging/commit/push/PR; separate owner visual approval is required first.

Implemented split desktop auth scene and mobile form, floating navigation rail and rounded list/detail panels on a continuous backdrop (removed opaque divider/shadow), shared palette/spacing/radius/typography, empty-state optical artwork, message/composer/actions, profile and settings sections. Midnight/Crystal/System and Full/Balanced/Reduced retained, with accessibility effective-level overrides. Technical Django/PostgreSQL/WS status is in expandable settings diagnostics; actionable offline/reconnect banners remain. Branding/copyright/legal/runtime dependency pins preserved.

Browser reproduced the registration defect: switching to Full emptied username and compact CSS hid nested Glisse Select spans. Native inputs/selects/buttons/dialogs now retain DOM identity across effects; Glisse is isolated to noninteractive optical lenses. Theme/profile values and focus survive intensity changes; dropdowns use native positioning and escape dialog clipping. No live form is wrapped in a conditional library component.

Session root cause verified: backend/.env has no configured signing key, so the former fallback generated a new one every process start. Development now exclusively creates/reuses ignored backend/.development-secret-key when no configured key exists; configured keys and production validation take precedence. Never publish/delete that file on normal restart. Prior randomly signed sessions may require one login. Database sessions and persistent HttpOnly/Lax cookies use 30 days; production Secure/CSRF/WebSocket authorization remains unchanged. Transient network errors preserve authenticated UI; online/pageshow retry restoration. No browser credentials/plaintext cache added.

PowerShell scripts use existing venv, explicit development/dotenv flags, database/check/migration readiness, hidden application processes and ignored .devchat-local logs/PID receipt. Stop validates workspace, PID creation time and command identity before stopping only its own process trees; PostgreSQL is untouched. Use localhost:3000 consistently (127.0.0.1 has separate cookies). Backend/frontend previously running in this worktree were identified and temporarily stopped for isolated acceptance, to be restored for owner review.

Validation so far: frontend10/10/lint/production build; backend7/7 (development key stability/corruption and production-control tests), user DB check/migration/drift PASS. MOB-01 Chromium28 + Firefox/WebKit56 viewport/language/theme cases and all3 core suites PASS (touch actions, draft/scroll/Back, pagination, peer WS, offline gap61/no duplicates, resume, keyboard-sized viewport, accessibility effects/cache bounds). Initial sandbox Firefox crashed before opening a page; normal-token rerun PASS. Final small initial-offline retry/settings-decoration/copyright refinements get a separate final-build visual/session gate. Persistent Chromium profile + actual backend restart already passed with 30-day HttpOnly/Lax cookie. First profile mixed Windows tokens and could not decrypt persisted cookies; new same-token profile passed. All data is synthetic, not mocked HTTP response content. Physical devices/OS sleep/network handoff remain unverified.

Private `.pqs-test/mob02/` contains preservation fingerprints, browser JSON, production build identifiers and screenshots. All user DB tables/.env/media matched the captured MOB-02 baseline; no migration applied or user messages/accounts edited. README/TASK/mobile-first architecture updated. Owner branch protection remains deferred; no E2EE/PWA/license/runtime dependency/model changes, main/merge/release actions.

Final local receipt: final-build frontend10/10/lint/build PASS. Chromium visual/session gate PASS,26 screenshots (6 screens x mobile/desktop x Midnight/Crystal +2 desktop empty states), EN/RU x3 choices x3 intensities keeps input identity/values/select focus, profile draft/dialog survives effects; initial session network fault shows Retry and does not redirect until a backend401. Screenshots use presentation names/content in the guarded synthetic DB only. Persistent user-token Chromium profile was closed/reopened; the full synthetic backend process tree was stopped, port8000 confirmed closed, then a new process started. Same HttpOnly/Lax session cookie and authorization survived, expiry30 days; `restart-proof.json` records old/new process IDs and port closure. Strict restart evidence supersedes earlier supervisor-only restart observations. `visual-results.json`, `matrix-acceptance.json`, final-build runtime hashes and `evidence/index.html` retain exact boundaries. Initial Retry selector used host-dependent locale; explicit EN rerun passed. No actual 30-day wall-clock wait or physical-device QA is claimed.

PowerShell syntax and occupied-port refusal PASS. Actual user-environment launcher start, verified stop and restart PASS; API/frontend/Admin HTTP200, persistent development key fingerprint equal across independent processes. Dedicated synthetic services/cluster stopped. User `.env`/media/all DB tables remain unchanged. Both worktree-local servers remain running at localhost:3000 and localhost:8000; logs/PID identity receipt under ignored `.devchat-local/`. Final strict UTF-8/conflict/scope/whitespace checks PASS; runtime manifests/locks/models/license unchanged, no staged files. Next action: owner reviews the running local redesign and26 screenshots and provides separate visual approval before any staging/commit/push/PR. Physical Android/iOS and owner branch protection stay deferred.

## MOB-02 - owner approval and publication / 2026-12-06

Owner explicitly approved the running local redesign and authorized the exact commit `feat: redesign Liquid Glass UI and fix session persistence (MOB-02)`, ordinary feature push and PR to dev. This approval supersedes the pending-review statements above. Approved frontend runtime hashes match the visual-acceptance receipt; design/code/dependencies are frozen. Previous local acceptance is reused; no test rerun needed. Generated Next CLI upgrade reminder is excluded from publication; existing agent instructions preserved. TASK and documentation status updated. Exact published SHA/PR and all five remote CI outcomes are recorded in PR Checks and the private publication receipt once known, without inventing results for a future SHA. No merge/release/main changes. Physical-device QA and owner branch protection remain deferred.


## MOTION-01 — Living Liquid Glass / 2026-12-06

Рабочий каталог `C:/Users/HP/Desktop/DevChat-maint01`, ветка `feature/motion-01` от полученного remote dev `d4becebd868ab0fc323baa2df292412947e3f190` (MOB-02 уже включён). Существующее изменение `frontend/AGENTS.md` сохранено; файл нами не редактировался. Нет staging/commit/push/PR/merge. Визуальная приёмка владельцем обязательна перед публикацией; прежние разрешения MOB-02/MAINT/LIC/PQS не распространяются на MOTION-01.

Добавлены CSS duration/easing/spring/stagger tokens, moving rail/settings indicators, elastic press, оптические блики, theme colour transitions, dialog entry/exit, menus/mobile panels, skeleton/typing/reactions/unread motion. Появление сообщений определяется новыми ID: исходная история, pagination, edits/reactions и duplicate echoes не повторяют entrance всей истории. Существующие native scroll, anchors, composer, long press и memory-only drafts/history сохранены. Scroll edge masks, localized floating date и latest-message button не меняют размеры истории; offline/recovery notices — overlays. Full/Balanced/Reduced и OS reduced-motion/transparency ограничивают эффекты; blur/filter не анимируются по кадрам. Формы не remount при смене оформления; autofill использует standard/WebKit правила. Клавиатурный focus trap учитывает roving tabindex и summary; discovery фокусируется эффектом без преждевременного native autofocus.

Проверки:
- Финальные frontend15/15, lint и Next16.5 production build PASS.
- Motion gate108 комбинаций auth (3 браузера ×2 размера ×EN/RU ×3 темы ×3 уровня),2 Chromium forced-autofill случая PASS; pageErrors0. Это принудительное browser pseudo-state, не настоящий saved-credential Firefox autofill.
- Последовательная viewport matrix84/84 (320/360/390/430/768/1366/1920, EN/RU, Midnight/Crystal) и все3 real HTTP/WS core suites PASS: long press/cancellation, reactions/edit/reply/delete, anchored pagination, drafts/scroll/Back/Forward, peer delivery, offline gap61/no duplicates, resume и keyboard-sized viewport. Синтетическая БД, без API response fixtures.
- После последних небольших focus/press/scrollbar/date/stagger уточнений сделан новый build и отдельные6/6 проверки Chromium/Firefox/WebKit desktop/mobile: Tab/Shift+Tab/keyboard focus return, discovery focus/return, date reset after locale change, JS animation только нового ID, cancellation Reduced. Не приписывать полную прежнюю матрицу новому build как повторный exhaustive run.
- Isolated Chromium151 profiling:6 samples ×3s, без параллельных browser suites/video encoding; p95 frame16.8–17.0ms, max50ms, CLS0, long tasks0. Ранние concurrent samples давали p95 до50.1ms; оба отчёта сохранены, physical-device performance не доказана.
- Две WebM записи около20s с typing/new message/reaction/date/latest/offline-recovery/settings/mobile Back готовы. Проверен декодированный кадр и скриншоты auth/settings.
- Зелёная горизонтальная линия не воспроизвелась: просмотрены production screenshots и CSS/Glisse usage, pixel scan6 auth images находит только32–34px зелёные участки логотипа. Причина НЕ установлена; не объявлять дефект исправленным или причиной Glisse/GPU без репродукции.

Авторитетные приватные артефакты находятся только в ignored `.pqs-test/motion01/`: `acceptance/browser-results.json`, `final/motion-results.json`, `final-focus.json`, `final-build.json` (runtime hashes/build ID), `isolated-profiling.json`, `final/trace-390.json`, `final/trace-1366.json`, `recordings/recordings.json`, `recordings/motion-mobile.webm`, `recordings/motion-desktop.webm`, `review.html`. Другие подпапки/FAIL JSON — промежуточная диагностика. Старый browser test ожидал немедленного unmount модалки: теперь ждёт exit completion. Один запуск использовал stale production server после rebuild; последовательный gate на свежем сервере PASS. Native mouse-focus Safari отличается от keyboard focus; клавиатурный возврат проверен Enter/Tab. WebKit не поддерживает standard scrollbar-color и использует существующий vendor pseudo-element fallback. Source/runtime hashes сверены с final-build receipt, staging пуст.

Изменённые файлы (без прежнего пользовательского AGENTS):
- `README.md`, `TASK.md`, `handoff.md`, `docs/architecture/motion-01.md`.
- `frontend/app/motion.css`, `frontend/app/lib/motion.js`, `frontend/app/lib/motion.mjs`.
- `frontend/app/page.js`, `frontend/app/page.module.css`, `frontend/app/auth.module.css`, `frontend/app/layout.js`.
- `frontend/app/lib/glass-controls.js`, `frontend/app/lib/theme-controls.js`, `frontend/app/lib/theme-controls.module.css`.
- `frontend/tests/motion.test.mjs`, `frontend/tools/motion-browser-regression.mjs`, `frontend/tools/record-motion.mjs`, `frontend/tools/mobile-browser-regression.mjs`, `frontend/tools/visual-browser-regression.mjs`.

Backend/schema/dependency/lock/license/E2EE sources unchanged. Пользовательская БД и её данные не изменялись; tests использовали отдельно созданную synthetic PostgreSQL БД. Полный backend suite и прежние аудиты не повторялись для frontend motion. Runtime зависимости не добавлены; Playwright/FFmpeg — уже имеющиеся внешние test tools.

Открыто: owner visual acceptance, физические Android/iOS/OS/GPU/keyboard проверки, настоящий saved-credential Firefox autofill, воспроизводимый случай зелёной линии. Успешное сохранение профиля/навигационный teardown может закрывать окно немедленно; пользовательские Cancel/Escape/backdrop проходят exit-анимацию. Не задерживать logout/navigation ради декоративной анимации. Commit/push/PR только после отдельного утверждения владельца.

English: approved MOB-02 preserved; motion/local browser evidence is ready for owner review. The final small refinements have separate6-case evidence, with the larger candidate matrix retained accurately. No backend/dependency/license/E2EE changes or publication. Physical devices and the unreproduced green-line origin remain unverified. Local server restoration/HTTP receipt is recorded below after synthetic test shutdown.


MOTION-01 server restoration: synthetic supervisor/application servers and dedicated PostgreSQL cluster stopped. Owner-environment launcher completed successfully; Django system check and migration readiness check PASS (nothing applied). Both requested servers remain running at http://localhost:3000 and http://localhost:8000; frontend login and backend health HTTP200 independently confirmed. Identity receipt/logs: ignored `.devchat-local/`; HTTP receipt: `.pqs-test/motion01/local-server-receipt.json`. Use localhost consistently to retain the same browser cookie jar. Оба сервера оставлены для визуальной приёмки; пользовательская БД не заменялась и не мигрировалась. Итоговые UTF-8/whitespace/conflict/scope/runtime-hash checks PASS; staging пуст. README/TASK/handoff/motion docs обновлены, зависимостей нет, публикации нет.


## MOTION-01 — owner approval and publication / 2026-12-06

Владелец визуально утвердил MOTION-01 и разрешил commit `feat: introduce living Liquid Glass motion system (MOTION-01)`, обычный push `feature/motion-01` и PR в `dev`. Это новое разрешение заменяет прежние pending/запрет публикации этого этапа. Дизайн/runtime заморожены; runtime hashes совпадают с final-build receipt. Пройденные локальные тесты/build/browser/profiling повторно не запускаются. Проверяется только публикуемый diff, состав stage, UTF-8/whitespace и сохранность исключений. В stage входит только явный список19 файлов MOTION-01, без ранее существовавшего `frontend/AGENTS.md`, `.pqs-test`, `.devchat-local`, media/env/credentials, видео/screenshots/evidence и generated output. Backend, зависимости/lock, лицензии, E2EE, main и пользовательские данные не меняются.

После публикации точные SHA/PR и результаты всех5 remote jobs сохраняются в PR Checks и ignored `.pqs-test/motion01/publication.json`; не приписывать будущему SHA прежнюю CI. Один запрошенный commit без amend/дополнительного CI-only commit. Merge/release/main запрещены до отдельного разрешения. English: owner approval received; exact MOTION-01 commit/push/PR authorized, approved runtime unchanged, local acceptance reused, five remote checks must be verified on the resulting SHA. Native/device/Firefox-autofill/green-line limitations recorded above remain open.
