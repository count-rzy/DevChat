# Threat model — DevChat PQS-02

## Активы и доверие

Пароли/hashes, session/CSRF cookies, SECRET_KEY/fallbacks, invite bearer codes, профили/аватары, переписка и метаданные/read cursors, backups/WAL. Браузер→HTTPS/WSS edge→proxy/ASGI→Django→PostgreSQL/Redis/private media. CI использует только синтетические данные.

Backend проверяет права; UI и знание ID не дают доступа. Противники: анонимный клиент, участник чужого диалога, бывший авторизованный socket, скомпрометированный edge/dependency/admin, пассивный сборщик ciphertext. Администратор сервера/БД видит сообщения: E2EE отсутствует.

## Угрозы и контроль

- **Stale socket:** server timer и свежая session/user/membership перед sensitive inbound/outbound. Номинальное idle окно30s плюс DB/scheduler, не realtime SLA. Ошибка закрывает соединение. Внешний timeout ожидания не отменяет уже запущенный SQL thread. 20 frames/sec/socket не заменяют edge connection/handshake quotas.
- **Timer/event race:** общий lock и revoked guard запрещают отправку после обнаруженного отзыва. Это не распределённая транзакция между последним DB read и send. При Redis outage membership может остаться до expiry, но delivery закрывается; fault test различает эти случаи.
- **ID/media:** auth + owner/shared-conversation gate + no-store; запрет публичного MEDIA_ROOT. Avatar content/size validation, random filenames. Final integration содержит только exact-username discovery: авторизация, минимальный ответ, 20/min на аккаунт и 100/hour на IP, fail-closed при неоднозначности регистра. Пустой запрос не открывает каталог; discovery grant не открывает профиль/аватар. Atomic PR #2 объединяет security hardening и эти privacy fixes; промежуточный security-only deployment исключён. Вложения ещё не реализованы.
- **CSRF/cookie theft:** Django CSRF/session, HttpOnly, SameSite=Lax, production Secure/HTTPS, exact origins. CORS не заменяет permissions. XSS/компрометация браузера/сервера не исправляется HMAC или PQC.
- **Config/secrets:** fail-closed production, explicit hosts/origins, случайный key из secret manager. Не доверять произвольным forwarding headers; proxy ограничивает upstream и strip входящих X-Forwarded-*.
- **Rate limits:** shared Redis, без молчаливого local fallback. REMOTE_ADDR за proxy может быть общим адресом; проверенный client-address boundary обязателен перед deployment.
- **Invites:** digest lookup + row lock, expiry/revocation; legacy validity сохранена. Plaintext code остаётся — подтверждённый остаточный риск. Admin search по code может попадать в URL/access logs: редактировать по ID, не искать bearer codes через URL, редактировать/исключать querystrings в логах.
- **Supply chain:** hash lock/npm integrity, targeted upgrades, OSV/PyPI/npm checks, SHA-pinned minimal-permission Actions. Это не независимая проверка всех исходников.
- **HNDL:** зависит от внешнего TLS key establishment и срока ценности переписки; roadmap отдельно. PQC migration не оправдывает ослабление классической защиты.

## Retention и удаление

Message.content хранится в PostgreSQL открытым для сервера текстом. Soft delete очищает текущее content и ставит deleted_at; tombstone/IDs/timestamps/replies/read metadata остаются. Старое содержимое может остаться в WAL/snapshots/backups. Физическое безопасное стирание и purge backup приложением не обеспечиваются.

Сроки retention сообщений/профилей/логов/backups/WAL не заданы в коде. Владелец до production утверждает сроки, ACL, legal holds, private restore-test и границы удаления. Не добавлять purge jobs без согласования потери данных. Backups/media шифровать управляемыми средствами с отдельными ACL/ключами; внешняя настройка не проверена.

Источники: [Django deployment](https://docs.djangoproject.com/en/5.2/howto/deployment/checklist/), [sessions](https://docs.djangoproject.com/en/5.2/topics/http/sessions/), [Channels auth](https://channels.readthedocs.io/en/stable/topics/authentication.html), [channels_redis](https://github.com/django/channels_redis).
