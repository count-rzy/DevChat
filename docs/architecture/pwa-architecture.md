# PWA architecture

DESIGN ONLY. Manifest/SW lifecycle сейчас не реализованы; существующие metadata icons не PWA implementation. Установка не создаёт hardware-protected keystore.

Будущий manifest: stable id/start_url/scope, standalone display, local icons нужных sizes/maskable, theme/background в рамках существующего дизайна. URL без auth tokens/plaintext. Android install UI browser-dependent, iOS Add to Home Screen — локализованная инструкция. Foreground messaging работает без установки.

Service Worker: только public shell/static allowlist, versioned caches. Не кешировать автоматически authenticated API/avatars/private media/SSR user data/decrypted messages. Outbox/keystore в app IndexedDB под единственным writer, не Cache API. SW не получает private keys/не запускает ratchet в push/background sync. Offline shell показывает lock/offline, не считает старую cookie действующей серверной сессией.

Update: waiting SW, завершение durable crypto transactions, проверка app/crypto/store compatibility, координация tabs, затем activate/reload. Без unsafe skipWaiting во время commit; stale writer fenced. Unsupported client блокирует send, downgrade cache не откатывает crypto state. Clear site data/uninstall/eviction могут уничтожить keys; persistence не recovery. [Browser security](../security/e2ee/browser-security.md).

Push optional, permission после user gesture/объяснения. Default notification — локализованное «Новое сообщение», без текста/имени/аватара/filename/reply/keys. Subscription endpoint/keys чувствительны, backend ACL; push provider видит endpoint/time/size. Web Push transport encryption не E2EE переписки. По click foreground auth+sync ciphertext+local unlock/decrypt.

Android Chrome/Firefox install/push/background проверяются отдельно. iOS/iPadOS Web Push для Home Screen web apps поддержан с16.4, permission от user gesture; обычная Safari tab не installed PWA. OS/user могут задержать/подавить уведомления. Always-on WS, гарантированный background sync/доставка не обещаются. [WebKit official](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/), [Push API](https://www.w3.org/TR/push-api/), [Service Workers](https://www.w3.org/TR/service-workers/).

Resume/sleep/network change: fresh auth/device check, cursor sync/dedupe/bounded reconnect; push только hint. Denied push/persistence/offline не включает plaintext fallback. Browser и PWA могут иметь разные storage partitions: если keys не общие, другой instance — replacement device+warning/peer reverify, не тихое второе устройство.

E2EE-05 gate: настоящие Android/iPhone install/update/uninstall/permissions/generic lock-screen preview/storage/sleep/reboot/Wi-Fi↔cellular tests. [Test plan](../security/e2ee/security-test-plan.md). Сейчас ни один не заявляется пройденным.
