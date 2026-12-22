# E2EE — расширенная модель угроз

Целевые требования, не реализованные гарантии. Дополняет [PQS threat model](../threat-model.md). Активы: plaintext/history, identity/prekeys/session secrets, graph metadata, auth/build/backup keys.

- ISP/пассивный перехват: HTTPS/WSS защищает transport, E2EE добавляет защиту после TLS termination. Домен/IP/размер/время видны; traffic analysis не решён.
- Пассивный DB/Redis/backup reader и администратор данных видят ciphertext новых потоков, public keys и metadata. Legacy plaintext/auth/profile/invites остаются чувствительными; E2EE их не защищает задним числом.
- Активный relay при неизменном доверенном клиенте может задерживать/удалять/повторять/переставлять envelopes, истощать prekeys и подменять directory. AEAD, identity pins и replay ledger предотвращают незаметное изменение содержимого; полнота истории/availability не гарантируются. Непроверенный первый ключ уязвим к подмене.
- Владелец/атакующий web origin, Next/build/SW может доставить JS, читающий plaintext/использующий ключи. CSP/SRI/WASM/non-extractable key не устраняют это полномочие. E2EE не гарантирует защиту от активного поставщика клиента. Independent release verification/reproducible builds помогают обнаружению; другая модель доставки вне scope.
- XSS/supply-chain код получает origin полномочия. Нужны безопасный DOM, pinned reviewed assets, CSP и ограничения источников. Worker не crypto security boundary.
- Украденное/скомпрометированное устройство: разблокированный vault, OS/browser malware, memory/экран раскрывают историю. Device lock уменьшает риск; remote revoke не стирает копии. Получатель может сделать screenshot/export.
- Replay/rollback: повтор не меняет state/UI дважды. Откат IDB/VPS backup не восстанавливает старый sending state; при неопределённости fail closed/new epoch+reverify, не state reuse.
- Message-key compromise должен ограничиваться соответствующим сообщением по SDK; session/identity/storage compromise шире. FS требует удаления старых secrets; PCS — прекращения доступа атакующего и успешного fresh key exchange. Постоянный malware/блокирующий ratchet relay не дают гарантии healing.
- HNDL: классический DH не закрывает будущую квантовую расшифровку записанного handshake. PQXDH адресует initial secret, SPQR/Triple Ratchet — дальнейшее обновление. Это не PQ authentication и не мгновенный PCS. Классический резерв требует явного принятия owner риска.

Для группы10–15 default policy: независимое сравнение fingerprints/QR до первой отправки; до verification send заблокирован. TOFU-only — только отдельное одобренное ослабление. Смена identity/device останавливает отправку и требует reverify. Directory signature того же сервера не доказывает его честность. Key transparency с внешними witnesses — отдельный проект; log на одном VPS не исключает split-view.

Single-device enforced через server device epoch и локальный pin, но malicious server может нарушить свой реестр; peer должен отвергать неизвестную замену. Password reset не восстанавливает identity и не скрывает смену устройства. Не обещать секретность сохранённого local archive при компрометации archive key.

Проверяемые свойства: context integrity, no downgrade/plaintext fallback, replay/durable atomic state, bounded skipped keys, no secret disclosure, private discovery и обязательное key-change warning. [Тесты](security-test-plan.md).

Источники: [PQXDH §4](https://signal.org/docs/specifications/pqxdh/), [DR §8](https://signal.org/docs/specifications/doubleratchet/), [WebCrypto security](https://www.w3.org/TR/webcrypto/). Спецификации не доказывают корректность будущего DevChat-клиента.
