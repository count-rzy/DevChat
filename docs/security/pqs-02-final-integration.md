# PQS-02 Final Integration — 2026-12-05

Статус: локальный integration acceptance gate пройден. По новому разрешению пользователя интеграция публикуется одним дочерним коммитом security HEAD в существующую feature/pqs-02-security-hardening и PR #2 → dev через fast-forward push. Merge/release запрещены. Точный итоговый SHA и remote CI доступны в [PR #2 Checks](https://github.com/count-rzy/DevChat/pull/2/checks); результаты локального gate ниже относятся к предыдущему этапу и не запускались повторно.

## Деревья и сохранность

- Исходник: исходный `DevChat`, `dev`, HEAD `a1c3ea0d3aaa3517829c142f713f87485f50d1c7`. Изначально20 modified +6 untracked, index пуст.
- Security: [PR #2 → dev](https://github.com/count-rzy/DevChat/pull/2), HEAD `c9d139d8c451ad6b05729dba7023130e8a628ad8`, open/mergeable. [PR run47414306392](https://github.com/count-rzy/DevChat/actions/runs/47414306392) и [push run47414297475](https://github.com/count-rzy/DevChat/actions/runs/47414297475): каждый5/5 success, проверено live.
- Integration: `integration/pqs-02-final-20261205`, от security HEAD, worktree перенесён из Temp в постоянный соседний каталог `DevChat-integration-pqs02`. Перенос проверен по SHA-256; локальные evidence/backup сохранены. Публикация направлена в существующую security-ветку, без отдельного PR.
- До обновления TASK исходные85/85 SHA-256 совпали. После документационного обновления единственное ожидаемое отличие snapshot — TASK.md; handoff.md новый. Все23 frontend app/tests файла совпадают побайтово с исходником. Пользовательские backend-файлы оригинала не изменены.
- Локальные snapshot85 файлов и backup26 dirty/new файлов: `.pqs-test/source-before.json`, `.pqs-test/source-backup/` integration worktree. Они игнорируются Git, не публиковать. .env/media/БД не переносились.

## Целевой review и решения

1. **Устранено атомарной интеграцией:** прежний security baseline содержал `public_profiles` со списком активных аккаунтов. В integration сохранён пользовательский exact discovery (`username__iexact`, не более двух совпадений для fail-closed неоднозначности). Пустой, частичный, wildcard и альтернативные параметры не возвращают каталог. Ответ — один минимальный пользователь либо null. Авторизованный подбор известных/угадываемых точных имён всё ещё возможен в пределах лимитов; абсолютную невозможность enumeration не заявляем.
2. Сохранены лимиты20/min на аккаунт и100/hour на IP, пятиминутный cache grant для нового диалога, существующие диалоги, owner/shared-conversation gates профиля/аватара. Успешный discovery сам по себе не открывает профиль/аватар. Production использует общий Redis; forwarding headers не стали доверенными.
3. Invite serializer и транзакционный lookup используют `available()` и digest; case-insensitive username validation сохранена. Safe avatar logging сохранён. Единственная новая миграция относительно dev — additive accounts0004; пользовательские миграции и модели не переписывались. Legacy validity проверена migration regression. Plaintext invite code остаётся переходным ограничением. Гонка регистрации case-equivalent usernames требует отдельного решения о constraint/данных и здесь не расширялась.
4. HTTP messaging и свежая WS session/user/membership authorization, timer, lock и cleanup сохранены; тесты logout/expiry/rotation/race/fanout прошли. Архитектура sessions/hashers не менялась. E2EE/PQC не добавлены.
5. Python lock/settings/migrations совпадают с security HEAD; конфликтов графа нет. Next/eslint-config-next16.4.6 и security transitive fixes объединены с Glisse1.0.1, React/DOM19.3.0 и темами. Новых зависимостей относительно security HEAD нет. Redis/channels-redis — два ранее добавленных security runtime packages. npm ls не выявил invalid direct dependencies, но сообщил optional sharp-wasm32/emnapi как extraneous.
6. CI PR filter расширен с dev на dev/main, push — на integration. Новый шаг frontend job отклоняет tracked root/nested AGENTS.md для PR в main. На dev оба файла сохраняются. Пять прежних имён checks сохранены.

## Проверки этого запуска

- PASS: `check --settings=config.test_settings`, `makemigrations --check --dry-run` — no issues/no changes.
- PASS: `PQS_TEST_REDIS=1` full `test accounts messaging core --settings=config.test_settings --noinput`:75/75,189.297s; PostgreSQL18 на55432 и Redis на56379. Fanout12 sockets/60 deliveries1.12s, watcher leaks нет. Ожидаемые warning logs получены в failure-injection tests.
- PASS: три новых `accounts.tests_security.IntegrationDiscoveryPrivacyTests`:3/3,1.995s. Проверены directory query variants/no-store, отсутствие profile/avatar доступа после lookup и истечение grant, общий IP-лимит между аккаунтами. Выполнены отдельно после полного suite; суммарно78 проверок, не единый78-test run.
- PASS: synthetic migration plan построен; `migrate --check` возвращает1, поскольку базовая synthetic DB намеренно пустая. Это не drift и не PASS applied-state. Миграции выполнялись только Django test runner в отдельной test DB, затем удалённой. Реальная пользовательская БД не подключалась/не мигрировалась.
- PASS: `scripts/check_production.py` — synthetic deploy check, не реальный deployment.
- PASS: fresh `npm ci --ignore-scripts --no-audit --no-fund`,343 packages; `npm test`8/8; lint; production build Next16.4.6. Сначала sandbox блокировал Google Fonts; сетевой повтор build прошёл без правок UI. Build сохраняет существующую зависимость от сети для Google Fonts.
- PASS: `uv pip check`34 packages; `scripts/check_lockfiles.py`34 exact installed versions и manifest/integrity; npm audit0; live `scripts/audit_dependencies.py`:36 Python entries/396 npm versions, OSV/PyPI findings пусты, upstream hashes verified.
- PASS: actionlint1.7.12 и штатный `git diff --check`, проверка отсутствия conflict markers/посторонних generated или secret-файлов; source preservation.
- Remote CI нового atomic integration SHA проверяется отдельно в существующем PR #2; старые security-only runs не заменяют эту проверку. Новый main PR guard на GitHub, браузер/Firefox/mobile/hydration, реальный TLS/proxy/backup/deployment остаются NOT RUN. Frontend logic/build не подменяют browser QA.

## Обязательные checks для branch protection

Live branch API: dev и main `protected:false`. Protection details дают403 из-за прав connector; настройки не менялись. Владелец должен настроить dev и, отдельно с разрешением на main, следующие required checks от GitHub Actions:

- `backend`
- `frontend`
- `advisories`
- `Hash install (ubuntu-latest)`
- `Hash install (windows-latest)`

Требовать PR review и актуальную базу перед merge; запретить force push/deletion/bypass. Выбирать checks после появления успешного integration PR run, без path filters/skip обхода. Frontend check включает запрет AGENTS.md для main. Static workflow validation не подтверждает удалённое enforcement.

## Атомарный порядок review и будущего merge

Этот порядок заменяет прежний план двух PR и промежуточного security-only merge.

1. Исходный dirty checkout остаётся неизменным. Полный integration tree сохранён в постоянном worktree. Единственный integration commit имеет parent c9d139d8c451ad6b05729dba7023130e8a628ad8 и содержит security hardening, Glisse, обе темы/уровни, exact discovery, privacy и messaging вместе.
2. Обычный fast-forward push направляется только в `feature/pqs-02-security-hardening`; PR #2 остаётся на `dev`. Force push, отдельный integration PR и промежуточный security-only merge не нужны и не выполняются.
3. На новом итоговом SHA проверить все5 jobs как минимум полного pull_request run, независимо от прежнего security CI. Описание PR обновить UTF-8 результатами local acceptance и ссылкой на новый run. Любые FAIL/BLOCKED исправлять до заявления о remote PASS; не отключать checks.
4. Владелец отдельно настраивает protection только dev по [инструкции](dev-branch-protection.md). Настройки в этой задаче не меняются. После отдельного разрешения разработчик делает один merge **полного PR #2** → dev и проверяет итоговые push checks. До разрешения merge запрещён даже при зелёном CI.
5. Browser/device и реальный deployment остаются отдельной приёмкой. Реальная пользовательская БД не подключалась; миграции требуют отдельного разрешения, backup и deployment checklist.
6. main не участвует. Будущий release — отдельное решение владельца; root и frontend AGENTS.md должны быть исключены из release tree с сохранением обоих на dev. main/release/E2EE в текущей задаче запрещены.

## Изменённые файлы

В исходном DevChat изменён только TASK.md (append), создан handoff.md. Исходные84 остальных файла snapshot совпали; прежний TASK сохранён полностью как префикс.

В integration относительно security HEAD объединён пользовательский код:
- `AGENTS.md`, `README.md`, `TASK.md`, `handoff.md`;
- `backend/accounts/{serializers,views,throttling,tests}.py`, `backend/messaging/{views,tests}.py`;
- `frontend/app/{auth-ui.js,auth.module.css,globals.css,layout.js,page.js,page.module.css}`, `frontend/app/lib/{chat.js,translations.js,glass-controls.js,theme-controls.js,theme-controls.module.css,theme.mjs}`;
- `frontend/{package.json,package-lock.json}`, `frontend/tests/{message-status.test.mjs,contrast.test.mjs,theme.test.mjs}`.

Собственные дополнения final integration: `.github/workflows/security.yml`, три теста в `backend/accounts/tests_security.py`, `docs/security/{pqs-02-final-integration,pqs-02-hardening-review,threat-model}.md`, записи в README/TASK/handoff. Шесть дополнительных frontend файлов могут отображаться в status из-за stat/CRLF, но `git diff` для них пуст; их содержимое совпадает с оригиналом. Manifest/lock после npm ci/build/audit совпадают с первоначальным resolved merge. Локальный evidence `.pqs-test/final-integration-evidence.json` не публикуется.

Тестовые сервисы остановлены после локального acceptance; данные не удалены. Перед atomic commit source84/84 unchanged + TASK append, frontend23/23 byte-identical; parent integration c9d139d. dev остаётся a1c3ea0, main остаётся ca83248. Публикуются только проверенные исходники и документация, без .pqs-test/.env/БД/media/node_modules/.next. Исторические проверки index/HEAD относятся к этапу до commit.


Atomic publication note: staged whitespace check выявил пустую последнюю строку в двух ранее untracked файлах theme.mjs/theme.test.mjs. Удалены только лишние EOF newline в integration, исходник сохранён. Содержимое JS без trailing whitespace совпадает с accepted files; повторный runtime gate не требуется.
