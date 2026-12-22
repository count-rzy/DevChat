# Криптографическая инвентаризация — PQS-02 delta

04.12.2026; база a1c3ea0d3aaa3517829c142f713f87485f50d1c7. Это сопровождение PQS-01 без повторного аудита внешних систем. Python runtime/hash CBOM: backend/requirements.txt, direct inputs: requirements.in. Frontend CBOM: frontend/package-lock.json. scripts/check_lockfiles.py проверяет установленный runtime и согласованность manifests; audit_dependencies.py проверяет OSV/PyPI и upstream hashes. Реализация в библиотеке не доказывает использование алгоритма приложением.

## Подтверждённые назначения

- **PBKDF2-HMAC-SHA-256**: Django5.2.18 default password hasher, 1 000 000 iterations в установленном django/contrib/auth/hashers.py. Приложение вызывает create_user/set_password/authenticate. Алгоритмы существующих записей реальной БД не читались.
- **HMAC-SHA-256**: Django signing, DB session payload и session auth hash (django/core/signing.py, django/contrib/auth/base_user.py). messaging/consumers.py:authorized_user вызывает стандартные hash/fallback API и constant_time_compare. Это MAC, не цифровая подпись RSA/ML-DSA, и не шифрование переписки.
- **SHA-256**: accounts/models.py:invite_digest и accounts/0004_invitation_lifecycle.py — digest случайного bearer-кода. accounts/throttling.py:rate_limit — cache key по identity; это не шифрование и не надёжная анонимизация IP/username с малым пространством перебора.
- **CSPRNG**: secrets.token_urlsafe(12) —96 бит случайности invite; token_urlsafe(50) — временный development SECRET_KEY. Production требует внешний стабильный случайный ключ. Django генерирует session keys/CSRF secret поддерживаемыми функциями; UUID4 только именует аватар.
- **SHA-256/SHA-512 supply chain**: requirements hashes/npm integrity проверяют байты пакетов, не заменяют аудит издателя.
- **SHA-1**: WebSocket Sec-WebSocket-Accept при реальном HTTP upgrade по RFC6455 в серверной библиотеке. Это не password hash и не подпись сертификата. WebsocketCommunicator не проверяет реальный TLS/HTTP upgrade.

## Библиотеки и внешняя граница

cryptography, pyOpenSSL, Twisted, Autobahn и платформенный TLS содержат реализации RSA, ECC, ECDSA, ECDH, DH, X25519, Ed25519, AES, HMAC и хешей. Прямого выбора RSA/ECC/Ed25519/DH/AES/ML-KEM/ML-DSA для сообщений в приложении нет. SHA-1/MD5 legacy helpers/hashers в пакетах не включаются автоматически; MD5/SHA1 password hashers приложением не активированы.

Реальные RSA/ECDSA certificates, ECDHE/X25519 groups и AES/ChaCha cipher suites HTTPS/WSS, Redis и PostgreSQL определяет provider/termination. Без handshake evidence нельзя объявлять конкретный алгоритм выбранным. Локальные integration tests используют plaintext только на loopback с синтетическими данными. Psycopg TLS обрабатывается libpq; обновление Python OpenSSL не обновляет CDN или libpq автоматически.

AES-128, HMAC и SHA-256 не считаются автоматически сломанными из-за квантового риска. Оценивать назначение, размер ключей и срок хранения. RSA/ECDH/X25519 без hybrid имеют отдельный HNDL риск. Нет утверждения о FIPS-validation всей цепочки по названию алгоритма.

## Непроверенные внешние компоненты

CDN/WAF и origin TLS; reverse proxy/scheme/REMOTE_ADDR; hosting/OS/OpenSSL/libpq; KMS/rotation; PostgreSQL at-rest encryption/ACL; Redis TLS/ACL; private media/object storage; backups/WAL/PITR/restore; production logs/retention; Actions runners/service images, permissions и branch protection. Владелец deployment должен вписать версии, владельцев, negotiated groups и evidence без private keys в checklist.

Источники: [Django passwords](https://docs.djangoproject.com/en/5.2/topics/auth/passwords/), [Django signing](https://docs.djangoproject.com/en/5.2/topics/signing/), [RFC6455](https://www.rfc-editor.org/rfc/rfc6455.html), [NIST FIPS203](https://csrc.nist.gov/pubs/fips/203/final), [FIPS204](https://csrc.nist.gov/pubs/fips/204/final).
