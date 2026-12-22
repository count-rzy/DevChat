# 🚀 DevChat — local setup / Локальный запуск

> **Alpha source snapshot, not a hosted service.** The instructions below run a **local development** copy. This project currently has **no production approval** and **no audited end-to-end encryption**. A Pillow security advisory remains open; see [RELEASE_STATUS.md](RELEASE_STATUS.md). Use a fresh local database and synthetic/demo accounts only.
>
> **Альфа-версия исходников, не готовый публичный мессенджер.** Запускайте только локально на отдельной тестовой базе. Сквозного шифрования пока нет; известная уязвимость Pillow остаётся открытой.

**Jump to:** [Windows / Русский](#windows--русский--первый-запуск) · [Windows / English](#windows--english--first-time-setup) · [Testing](#проверки--tests) · [Troubleshooting](#неполадки--troubleshooting)

## Windows / Русский — первый запуск

### 0. Что нужно заранее

Установите и проверьте:

- **Windows 11**, **Python 3.14** (команда `py -3.14`), **Node.js 24.14.1** с npm и **PostgreSQL 18**.
- Git (для клонирования) или распакованный ZIP с ветки `main`.
- Запущенный PostgreSQL, доступ к **своему** локальному администратору PostgreSQL/pgAdmin.
- Интернет для первого скачивания Python/npm-зависимостей и веб-шрифтов Next.js. Порты **3000** и **8000** должны быть свободны.
- **Redis для одиночного локального запуска не обязателен**; в production требуется отдельная защищённая настройка Redis.

Проверьте в PowerShell:

```powershell
py -3.14 --version
node --version
npm --version
```

Команды ниже выполняйте **из корня DevChat** (где находятся каталоги `backend`, `frontend`, `scripts`). Ничего не запускайте с правами администратора Windows без причины; **UAC менять не нужно**.

### 1. Получить исходники

```powershell
git clone https://github.com/count-rzy/DevChat.git
cd DevChat
git switch main
```

Если скачали **Code → Download ZIP**, просто распакуйте архив и откройте PowerShell в корне папки; команды `git` тогда не нужны.

### 2. Установить зависимости

```powershell
py -3.14 -m venv .\backend\.venv
& .\backend\.venv\Scripts\python.exe -m pip install --require-hashes --only-binary=:all: -r .\backend\requirements.txt
npm ci --prefix .\frontend
```

`backend/.venv` и `frontend/node_modules` локальные, **не** хранятся в Git. Не заменяйте закреплённые версии случайным `pip install -U` или `npm audit fix`.

### 3. Создать отдельную тестовую базу PostgreSQL

**Не используйте существующую базу с настоящими переписками.** Через pgAdmin создайте:

- роль с правом LOGIN: `devchat_local` и **свой уникальный пароль**;
- новую базу: `devchat_local_db`, владелец `devchat_local`.

Альтернатива для тех, у кого доступна команда `psql`: откройте `psql -U postgres -h 127.0.0.1 -d postgres` и выполните SQL, **заменив пароль**:

```sql
CREATE ROLE devchat_local WITH LOGIN PASSWORD 'REPLACE_WITH_A_PRIVATE_PASSWORD';
CREATE DATABASE devchat_local_db OWNER devchat_local;
```

Если эти имена уже заняты, **не удаляйте** существующие объекты: выберите уникальные имя роли/базы и используйте их в `.env`. Не копируйте пароль в Git, коммиты или отчёты.

### 4. Настроить приватный `backend/.env`

```powershell
Copy-Item .\backend\.env.example .\backend\.env
notepad .\backend\.env
```

Убедитесь, что в файле есть значения (пароль подставьте **тот же**, что назначили роли PostgreSQL):

```dotenv
DJANGO_ENV=development
DJANGO_DEBUG=True
DJANGO_LOAD_DOTENV=true
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
DB_NAME=devchat_local_db
DB_USER=devchat_local
DB_PASSWORD="YOUR_PRIVATE_LOCAL_DB_PASSWORD"
DB_HOST=127.0.0.1
DB_PORT=5432
DB_SSLMODE=prefer
DJANGO_SECRET_KEY=
REDIS_CACHE_URL=
REDIS_CHANNEL_URL=
```

Остальные настройки из `.env.example` можно оставить. **Пустой `DJANGO_SECRET_KEY` допустим только для development**: приложение создаёт локальный `backend/.development-secret-key`. Не удаляйте его между перезапусками и не публикуйте.

### 5. Инициализировать *только новую* тестовую базу

`Start-DevChat.ps1` **не выполняет миграции автоматически**. Сначала явно проверьте план, затем примените его **только к созданной вами пустой локальной базе**:

```powershell
$env:DJANGO_ENV = "development"
$env:DJANGO_LOAD_DOTENV = "true"
$env:DJANGO_SETTINGS_MODULE = "config.settings"

& .\backend\.venv\Scripts\python.exe .\backend\manage.py check
& .\backend\.venv\Scripts\python.exe .\backend\manage.py migrate --plan

# Только после проверки DB_NAME/DB_HOST/DB_USER и плана:
& .\backend\.venv\Scripts\python.exe .\backend\manage.py migrate
& .\backend\.venv\Scripts\python.exe .\backend\manage.py createsuperuser
```

Последняя команда создаёт локального администратора Django — задайте свои учётные данные. Для существующей базы с ценными данными эти шаги **не** предназначены: сначала нужна резервная копия и отдельный план миграции.

### 6. Запустить DevChat

Из корня проекта:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\Start-DevChat.ps1
```

При успешном старте открывайте:

- **UI:** http://localhost:3000
- **Django admin:** http://localhost:8000/admin/
- **Проверка API:** http://localhost:8000/api/health/

Для обычной регистрации нужен **одноразовый код приглашения**: войдите под созданным администратором в Django admin, создайте `InviteCode`, сохраните и используйте его в форме регистрации DevChat. Код не публикуйте. Для проверки переписки создайте два *тестовых* аккаунта с отдельными приглашениями.

**Всегда открывайте UI через `localhost:3000`**, не смешивайте его с `127.0.0.1:3000` — cookie-сессии у этих хостов различаются.

Остановка (из корня проекта):

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\Stop-DevChat.ps1
```

Скрипт останавливает только процессы, запущенные его парой, **не PostgreSQL**. Перезапуск: `powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\Start-DevChat.ps1 -Restart`.

---

## Windows / English — first-time setup

This is a **development-only** alpha. No public deployment or verified E2EE. Use an isolated PostgreSQL database and synthetic accounts.

1. Install Python **3.14**, Node **24.14.1**, npm, PostgreSQL **18** and Git (or extract the `main` ZIP). Ensure PostgreSQL is running and ports 3000/8000 are free.
2. From the repository root, install pinned packages:

   ```powershell
   py -3.14 -m venv .\backend\.venv
   & .\backend\.venv\Scripts\python.exe -m pip install --require-hashes --only-binary=:all: -r .\backend\requirements.txt
   npm ci --prefix .\frontend
   ```

3. In pgAdmin, create a **new local** PostgreSQL login role `devchat_local` with a private password, and a new database `devchat_local_db` owned by that role. Do **not** overwrite or migrate an existing user database.
4. Copy `backend/.env.example` to private `backend/.env`; set `DJANGO_ENV=development`, `DJANGO_LOAD_DOTENV=true`, `DB_NAME=devchat_local_db`, `DB_USER=devchat_local`, `DB_PASSWORD` to the matching password, and `DB_HOST=127.0.0.1`. Keep Redis URLs empty for a single-server local setup. A development signing key is generated locally if `DJANGO_SECRET_KEY` is blank.
5. Explicitly inspect and apply migrations **only to the new isolated database**:

   ```powershell
   $env:DJANGO_ENV = "development"
   $env:DJANGO_LOAD_DOTENV = "true"
   $env:DJANGO_SETTINGS_MODULE = "config.settings"
   & .\backend\.venv\Scripts\python.exe .\backend\manage.py check
   & .\backend\.venv\Scripts\python.exe .\backend\manage.py migrate --plan
   & .\backend\.venv\Scripts\python.exe .\backend\manage.py migrate
   & .\backend\.venv\Scripts\python.exe .\backend\manage.py createsuperuser
   ```

6. Run `powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\Start-DevChat.ps1` from the root. Browse **http://localhost:3000** and use **http://localhost:8000/admin/** to create a one-time `InviteCode` for local user registration. Use `scripts/Stop-DevChat.ps1` to stop app servers.

The startup script only checks a pre-installed Python environment, database migrations and service readiness; it **does not** install dependencies, create PostgreSQL roles/databases, or migrate data.

## Проверки / Tests

For a frontend-only quality check (no account/database setup required for **unit tests**; a full browser workflow does require services):

```powershell
npm test --prefix .\frontend
npm run lint --prefix .\frontend
npm run build --prefix .\frontend
```

For backend consistency in a configured **development** environment:

```powershell
$env:DJANGO_ENV = "development"
$env:DJANGO_LOAD_DOTENV = "true"
& .\backend\.venv\Scripts\python.exe .\backend\manage.py check
& .\backend\.venv\Scripts\python.exe .\backend\manage.py migrate --check
```

The CI backend tests use a *separate synthetic test profile* (`config.test_settings`, PostgreSQL on port 55432, optional Redis on 56379). **Do not** run them against an existing user database. See [security workflow](.github/workflows/security.yml) and [deployment checklist](docs/security/deployment-checklist.md).

## Неполадки / Troubleshooting

| Symptom / Симптом | Check / Что проверить |
| --- | --- |
| `Missing backend/.venv` | Run step 2; use Python **3.14**, ensure `backend/.venv/Scripts/python.exe` exists. |
| `Get-Command node.exe` or Next.js missing | Install Node **24.14.1**, run `npm ci --prefix .\frontend`. |
| Database connection/authentication error | PostgreSQL service running? Is `backend/.env` private and configured with the *new* DB, host, port, role and password? |
| `Pending migrations or database unavailable` | Review `migrate --plan`, then migrate **only the new local test database**. The launcher will not migrate for you. |
| Port 3000 or 8000 already in use | Stop the process **you own**, or the previous DevChat run with `Stop-DevChat.ps1`. The launcher will not kill unrelated processes. |
| Login/cookies behave inconsistently | Browse **http://localhost:3000** consistently, not `127.0.0.1`. |
| Registration rejects a code | Create a fresh unused `InviteCode` in Django admin. Invitations can expire or be revoked. |
| Startup fails after spawning processes | Inspect ignored `.devchat-local/backend.err.log` and `.devchat-local/frontend.err.log`; do not paste logs containing secrets. |
| `npm audit` flags a security issue | This alpha is not production-approved. Follow [RELEASE_STATUS.md](RELEASE_STATUS.md); **never** silence audit findings merely to get a green badge. |

## Other operating systems

The bundled `Start-DevChat.ps1` / `Stop-DevChat.ps1` are **Windows-specific**. On Linux/macOS you must install a Python 3.14 virtualenv, PostgreSQL and npm packages, load equivalent **development-only** settings, explicitly initialize a fresh database, and start backend (`python backend/manage.py runserver 127.0.0.1:8000`) and frontend (`npm run dev --prefix frontend -- --hostname 127.0.0.1 --port 3000`) as separate processes. This manual flow has **not** been independently exercised here; use the [development architecture](docs/architecture/deployment-architecture.md) for constraints, and do not interpret this as a production launch recipe.

## Safety / Безопасность

- Never commit `backend/.env`, `backend/.development-secret-key`, passwords, avatars, user databases or personal messages.
- Use **synthetic** invite codes and demo users for testing. Do not apply migrations to a real database without an explicitly reviewed backup/plan.
- No E2EE today; server stores message plaintext. The [Pillow advisory](RELEASE_STATUS.md#outstanding-security-advisory) is unresolved. Not approved for internet-facing deployment.
- Exact-version license/copyright and Corresponding Source requirements are explained in [RELEASE_STATUS.md](RELEASE_STATUS.md), [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and [CORRESPONDING_SOURCE.md](CORRESPONDING_SOURCE.md).
