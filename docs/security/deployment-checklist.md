# Deployment checklist

PQS-02 проверяет конфигурацию и регрессии. Реальный deployment не проверен; внешние пункты остаются открытыми до evidence владельца. Тестовые credentials из test_settings.py не использовать в production.

## Секреты/config — владелец deployment

- [ ] DJANGO_ENV=production, DJANGO_DEBUG=false, DJANGO_LOAD_DOTENV=false; реальные DB_NAME/DB_USER/DB_HOST/DB_PORT и secrets через secret manager. Не использовать test_settings в production.
- [ ] Генерировать DJANGO_SECRET_KEY CSPRNG в приватной среде (secrets.token_urlsafe(64)); длина≥50 не доказывает энтропию ручного текста. Не печатать в CI/shell history/отчётах и NEXT_PUBLIC_*.
- [ ] Явные DNS hosts без wildcards/dot-domain/localhost. Exact HTTPS CORS/CSRF origins без path/trailing slash. Не ослаблять SameSite=Lax автоматически ради cross-site схемы.
- [ ] Плановая ротация: новый key + JSON массив предыдущего в DJANGO_SECRET_KEY_FALLBACKS (до2), time-box не дольше срока жизни нужных сессий/подписанных данных, затем удалить fallback. При компрометации старый key не сохранять ради удобства.
- [ ] Channels4.3.2 initial auth не делает Django fallback refresh. Активный consumer поддерживает fallback; перед reconnect при плановой ротации выполнить HTTP /api/accounts/me/ для обновления cookie. Без refresh возможен logout. Coordinated maintenance/re-auth объявить пользователям; бесшовная ротация всех sockets не обещается.

## HTTPS/WSS/proxy — владелец edge

- [ ] Сертификат/цепочка/hostname, поддерживаемая TLS политика; реальные HTTPS redirect, Secure cookies, no-store private API/media, WSS upgrade, Origin rejection, idle logout/reconnect.
- [ ] Приложение НЕ доверяет X-Forwarded-Proto/Host/For. Сохранить достоверную ASGI scheme: TLS до ASGI либо проверенный механизм server/proxy на закрытом upstream. Иначе SSL redirect может зациклиться. Не добавлять SECURE_PROXY_SSL_HEADER вслепую. Закрыть прямой upstream, strip подставленные headers; проверить REMOTE_ADDR для rate limits.
- [ ] HSTS rollout: seconds3600, includeSubDomains=false/preload=false сначала. После проверки DNS/HTTPS увеличить до31536000; subdomains/preload только по решению владельца. После rollback HSTS живёт у клиента до expiry; preload обратим не мгновенно.
- [ ] Будущий hybrid canary по pqc-roadmap, пока не включён; сохранить handshake baseline.

## DB/Redis/media — инфраструктура

- [ ] Remote PostgreSQL: DB_SSLMODE=verify-full + DB_SSLROOTCERT, trusted CA/hostname, least-privilege user/private network. Disable только для явного loopback. Отдельно проверить wrong-CA/hostname negatives.
- [ ] REDIS_CACHE_URL/REDIS_CHANNEL_URL: authenticated rediss, разные DB/endpoints (например0/1), без query overrides. REDIS_SSL_CA_CERTS при своей CA; hostname/CA verification, timeouts3s. Cluster с одной DB требует разных endpoints/поддерживаемой схемы, не несуществующих DB indexes.
- [ ] Redis TLS/ACL/firewall, порт не публичный. Cache и Channels не делят DB: cache.clear не должен затрагивать channel data. Данные приложения не переключаются молча на local cache при outage.
- [ ] Private persistent media, никакого публичного MEDIA_ROOT. Backups/WAL/media: managed encryption, KMS ACL, retention, restore rehearsal. Эта ветка не шифрует существующую БД.
- [ ] Multi-worker fanout/shared rate limits, graceful restart, DB/Redis outage, квоты подключений, latency/CPU/SQL budget.

## Invite migration/rollback — разработчик + DBA

- [ ] Приватный backup/restore rehearsal и migrate --plan до применения на реальных данных; без вывода codes.
- [ ] accounts0004 добавляет nullable unique digest, expiry/revocation и backfill SHA-256. Старые code/is_used/validity сохранены (expires_at=NULL); новые invites7дней. Plaintext пока остаётся.
- [ ] Migrate к пользовательской DB автоматически не запускать. Согласовать DDL/backfill locks по реальному объёму; chunked iterator не делает транзакцию неблокирующей.
- [ ] Rollback предпочтительно app-only с сохранением новых колонок. Reverse0004 теряет metadata, не выполнять автоматически. Старый app игнорирует expiry/revocation: закрыть регистрацию на edge при rollback либо сохранить исправленный backend. Next не откатывать на известную уязвимую версию.

## Локальная приёмка — разработчик

```powershell
# Только dedicated synthetic PostgreSQL localhost:55432:
.venv/Scripts/python.exe -B backend/manage.py check --settings=config.test_settings
.venv/Scripts/python.exe -B backend/manage.py makemigrations --check --dry-run --settings=config.test_settings
.venv/Scripts/python.exe -B backend/manage.py test accounts messaging core --settings=config.test_settings --noinput
# Dedicated Redis localhost:56379, cacheDB14/channelDB15:
$env:PQS_TEST_REDIS='1'
.venv/Scripts/python.exe -B backend/manage.py test accounts messaging core --settings=config.test_settings --noinput
Remove-Item Env:PQS_TEST_REDIS
.venv/Scripts/python.exe -B scripts/check_production.py
.venv/Scripts/python.exe -B scripts/check_lockfiles.py
.venv/Scripts/python.exe -B scripts/audit_dependencies.py
npm ci --prefix frontend --ignore-scripts --no-audit --no-fund
npm test --prefix frontend
npm run lint --prefix frontend
npm run build --prefix frontend
npm audit --prefix frontend --package-lock-only --audit-level=low
```

Python hash install в новых Windows/Linux env: python -m pip install --require-hashes --only-binary=:all: -r backend/requirements.txt, затем pip check/check_lockfiles. Python3.14; не заменять пользовательский venv. Стартовый HSTS профиль намеренно даёт W005/W021. check_production проверяет full opt-in профиль без подавления checks; он не проверяет настоящие сетевые certificates.

- [ ] Сохранность исходных dirty files; Glisse/themes интегрировать отдельным review, без включения чужой работы в security commit.
- [ ] Remote Actions должны пройти на опубликованном точном SHA; до публикации только локальный gate. GitHub reporting/branch protection/environment permissions подтвердить владельцу.
- [ ] Merge/release в этой задаче запрещены. AGENTS.md исключить из будущей main integration отдельным reviewed планом, не удаляя файл владельца.

Источники: [Django deployment](https://docs.djangoproject.com/en/5.2/howto/deployment/checklist/), [fallbacks](https://docs.djangoproject.com/en/5.2/ref/settings/#secret-key-fallbacks), [channels_redis](https://github.com/django/channels_redis), [libpq TLS](https://www.postgresql.org/docs/18/libpq-ssl.html).
