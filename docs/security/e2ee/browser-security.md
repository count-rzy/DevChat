# Browser security

Требования, не внедрённые гарантии. [Threat model](threat-model.md) сохраняет доверие к доставляемому клиенту.

WebCrypto даёт primitives/CryptoKey, не PQXDH/ratchet API. Нужные algorithms/import/export/structured clone проверять на конкретных browser versions; не считать API универсальным ML-KEM/Signal provider. WASM может хранить raw secrets в linear memory; extractable:false к ним не применяется. Same-origin malicious JS способен использовать даже настоящий non-extractable key. [W3C WebCrypto](https://www.w3.org/TR/webcrypto/).

IndexedDB атомарность/durability проверяется crash tests. `navigator.storage.persist()` запрашивается с проверкой результата; quota/eviction обрабатываются. Persistence не backup/вечная гарантия. Clear site data, private context, PWA uninstall/OS pressure могут уничтожить ключи; loss определяется до send. Не определять private mode fingerprinting tricks: проверять storage capabilities и предупреждать о риске. PWA/browser storage sharing не предполагается. [Storage Standard](https://storage.spec.whatwg.org/).

No keys/plaintext в localStorage/sessionStorage/URL/analytics/crash reports. Theme/locale preferences в localStorage допустимы. Локальный search по памяти или отдельно encrypted index после review; queries не уходят серверу. SSR/RSC/server actions/cache не получают decrypted content.

Render text как React text nodes, без message HTML/unsafe links. Future markdown требует sanitizer review. Никаких автоматических внешних previews/remote assets. Authenticated APIs no-store; private data не в shell cache.

CSP сначала report-only на стенде, затем enforce: self allowlists, script nonce/hash, object-src none, base-uri none, frame-ancestors none, ограниченные connect/worker sources. wasm-unsafe-eval только при доказанной необходимости; общий unsafe-eval запрещён. Inline theme bootstrap/Next hydration и Glisse dynamic styles требуют совместимого nonce/hash/style policy и regression всех тем. Нельзя объявить строгий CSP готовым без проверки. Политика действует и для worker responses.

Trusted Types только при runtime support и проверке Next/Glisse sinks, без permissive default policy. Unsupported browser сохраняет escaping/CSP; TT не cross-browser гарантия. [W3C Trusted Types](https://www.w3.org/TR/trusted-types/).

Никаких third-party runtime scripts/analytics/CDN fonts. Next/font сейчас загружает Geist при build и self-hosts результат; будущая reproducible supply использует pinned local assets с OFL notices, сохраняя дизайн. Lock/integrity/code review/artifact hashes/минимальные CI credentials уменьшают supply-chain риск, не устраняют доверие к JS origin.

Service Worker с минимальным scope/versioned public static allowlist. Не дешифрует push и не владеет ratchet writer. Update ждёт окончания crypto transactions, координирует tabs и reload; skipWaiting/clients.claim не прерывают durable commit. Несовместимый offline client блокирует send до update. Hash/SRI помогают против corruption, но malicious origin может заменить HTML/SW и hashes. [Service Workers](https://www.w3.org/TR/service-workers/).

Workers не security boundary. Locks/fencing — из [key design](key-management.md); при недостаточных primitives один crypto context, не localStorage spinlock. [PWA lifecycle](../../architecture/pwa-architecture.md).
