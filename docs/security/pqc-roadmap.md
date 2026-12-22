# PQC roadmap

04.12.2026. PQS-02 не внедряет E2EE, ML-KEM/ML-DSA и не заявляет quantum-safe статус. NIST/NSA используются для приоритизации и crypto-agility. Предписание NSA для National Security Systems не объявляется обязательным compliance-режимом частного DevChat.

## Приоритеты, владельцы и критерии

- **P0 — разработчик:** acceptance hardening (отзыв sockets без ping, dependency fixes, production fail-closed, CI). **Владелец deployment:** определить срок конфиденциальности переписки и объём хранения. Выход: доказательства проверок и классификация данных.
- **P1 — инфраструктура:** заполнить внешнюю часть CBOM: CDN→proxy→ASGI, Redis, PostgreSQL, backups/WAL, KMS, GitHub; версии, TLS/ACL, rotation. Выход: handshake/restore/rotation evidence без секретов.
- **P2 — владелец TLS/CDN:** canary гибридного **X25519MLKEM768** в TLS1.3 по RFC10024 при поддержке провайдером и обеими сторонами. Сохранить согласованный классический fallback для старых клиентов; он совместим, но не даёт PQ-конфиденциальности этим соединениям. Проверить браузеры, mobile/middleboxes, WSS upgrade/reconnect, ClientHello/MTU, latency/CPU, negotiated group и отдельно origin hop. Выход: измерения, исключения, rollback TLS config.
- **P3 — продукт/security reviewer:** отдельно рассмотреть ML-DSA для действительно нужных цифровых подписей (например, будущие подписанные артефакты). Не заменять Django HMAC/session/CSRF и password hashing ML-DSA. Возможное E2EE требует отдельного threat model, аудитированного протокола, device identity/verification, recovery и multi-device semantics; здесь отсутствует.

## HNDL и ограничения

Harvest Now, Decrypt Later касается записанного сетевого ciphertext с будущим уязвимым key establishment. Риск возрастает при долгой ценности переписки. Классический ECDHE forward secrecy сам по себе не постквантовый. Hybrid снижает риск только на реально согласовавшем его участке; не шифрует данные от сервера и не исправляет украденную БД. Hybrid key exchange не переводит подпись сертификата на ML-DSA.

ML-KEM/FIPS203 — установление общего секрета через поддерживаемый протокол, не самодельное шифрование сообщений. ML-DSA/FIPS204 — цифровые подписи. AES/HMAC/SHA-256 оценивать по назначению, ключу, срокам, не объявлять автоматически уязвимыми.

Откат canary: предыдущий список TLS groups с сохранением HTTPS/WSS, проверки сертификатов и безопасного классического TLS. Не выключать верификацию ради совместимости. До canary согласовать пороги handshake/reconnect failures, latency/CPU и критерии отката.

## Официальная основа

- [NIST IR8547](https://csrc.nist.gov/pubs/ir/8547/final), [FIPS203](https://csrc.nist.gov/pubs/fips/203/final), [FIPS204](https://csrc.nist.gov/pubs/fips/204/final).
- [NIST statement03.12.2026](https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security): актуальные стандарты, ускорение миграции.
- [NSA statement02.12.2026](https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4662430/nsa-advises-immediate-transition-to-post-quantum-cryptography-to-protect-nation/): ускорение перехода NSS.
- [IETF RFC10024](https://www.rfc-editor.org/rfc/rfc10024.html): hybrid groups для TLS1.3. Roadmap описывает будущую проверку, не уже выполненную миграцию.
