# Mobile-first architecture

## MOB-02 — local visual review / 2026-12-06

Floating desktop navigation rail and separate rounded list/detail surfaces share
one backdrop; there is no opaque sidebar-divider shadow. Narrow screens retain
MOB-01 full-screen navigation, history, draft/scroll memory and keyboard handling.
Auth uses a split editorial layout on desktop and a single scrollable form on mobile.
Midnight/Crystal/System and Full/Balanced/Reduced share spacing, radii and typography.
Full combines layered highlights/rims with Glisse optical decoration; Balanced uses
cheaper glass, Reduced opaque surfaces. Accessibility preferences override effective
rendering without changing the saved choice. Glisse never wraps live forms/dialogs:
native stable inputs/selects keep values, focus and state across effect changes.
Compact label hiding applies only to a direct caption, not nested library markup.

Django/PostgreSQL health lives inside settings diagnostics. Offline/reconnect banners
remain visible where they affect sending. Sessions use the database and a 30-day
persistent HttpOnly/Lax cookie; production Secure/CSRF/WS controls stay intact.
Development uses the configured signing key or a persistent ignored local key;
localhost and 127.0.0.1 remain separate cookie hosts. Network failures do not clear
authenticated state; only an actual 401 does. Browser storage contains preferences,
never credentials or new plaintext message caches.

Русский: локальный редизайн и стабилизация регистрации/сессий; визуальное утверждение
владельца ещё требуется. E2EE/PWA/schema/runtime dependencies не добавлены.

## MOB-01 — implemented web experience / 2026-12-06

DevChat uses a full-screen conversation list and a full-screen chat below768px; desktop keeps the master/detail layout. Native history entries contain only `?chat=<id>`. In-app Back, browser Back/Forward and authenticated deep links share the same selection. Existing backend membership checks remain authoritative; an inaccessible/invalid selection falls back to the list. Search, profile, language and appearance controls remain reachable.

Черновики, загруженные страницы истории и позиции прокрутки хранятся **только в памяти текущей страницы**, отдельно для каждого диалога. Они переживают Back/Forward, переключение чатов и background/resume без перезагрузки. Закрытие, reload или выгрузка вкладки ОС теряют это состояние; постоянного plaintext cache, offline outbox или автоматической повторной отправки нет. Не сохраняются новые тексты в localStorage/sessionStorage/IndexedDB/CacheStorage; localStorage по-прежнему содержит только настройки языка/темы/эффектов.

Composer is multiline, uses `100dvh`, `viewport-fit=cover`, `interactive-widget=resizes-content` and VisualViewport resize/scroll events where available. Pinch zoom remains enabled. Safe-area padding,44px mobile targets, scrollable authentication/forms and wrapping long text address narrow screens. History stays anchored when loading older pages or reading above the bottom; Latest messages explicitly returns to the bottom. Navigation caches are memory-only and end with the page session.

Long press opens actions without executing them. Pointer movement/scroll cancels the hold; explicit buttons provide accessible alternatives. Reply/reaction/edit/delete still use the existing HTTP/CSRF endpoints and authorization. Server-saved/read indicators retain their existing meaning; HTTP201 is not proof of device delivery.

При hidden/pagehide/offline соединение закрывается; visible/pageshow/online повторно проверяют сессию, запрашивают историю и создают WS заново. Bounded exponential backoff с jitter и heartbeat/pong обнаруживают разрывы; HTTP fallback остаётся. Reconciliation проходит несколько страниц до границы ранее загруженной истории, обновляя сообщения по ID без дубликатов. Список без открытого чата обновляется в foreground. `navigator.onLine` — только сигнал: при отказе сервера запрос может завершиться ошибкой, черновик остаётся; offline send отключён, durable delivery не обещается.

Midnight/Crystal/System and Full/Balanced/Reduced remain available with Glisse1.0.1. Mobile CSS bounds blur and avoids effects on message rows. Reduced-motion uses the Balanced rendering path for a saved Full choice; reduced-transparency uses Reduced. The stored choice is retained, and accessibility preference changes apply live. No new runtime dependencies, backend/model changes, E2EE, Service Worker, push or PWA installation behavior are introduced.

Browser acceptance uses `frontend/tools/mobile-browser-regression.mjs` and `scripts/mob01_browser_fixture.py` on an explicitly isolated, empty `mob01_*` PostgreSQL database. The fixture refuses dotenv, the user DB port and non-loopback configuration. Playwright/browser binaries are external local test tools, absent from runtime manifests. Set `MOB_PLAYWRIGHT_MODULE`, `MOB_FIXTURE_PATH`, `MOB_EVIDENCE_DIR`, `MOB_BASE_URL`, `MOB_API_URL` and optionally `MOB_CHROMIUM_EXECUTABLE`; provision the synthetic backend/frontend before running `node frontend/tools/mobile-browser-regression.mjs`. Private artifacts are retained under ignored `.pqs-test/mob01/`, never committed.

Acceptance PASS:84 viewport/language/theme cases on Chromium151.0.7922.34, Firefox159.0 and WebKit27.2, plus separate targeted lifecycle/touch/history tests on the same unchanged production build. Viewports:320×568,360×800,390×844,430×932,768×1024,1366×768,1920×1080; both languages/themes, plus System and all effect levels. Tests10/10, lint/build PASS; pageErrors0. Private `core-results.json`, `browser-results.json` and screenshots record the two browser scopes. Browser automation, simulated lifecycle events and resized keyboard viewport do not establish physical Android/iOS keyboard, notch/safe-area, native edge gesture, actual OS sleep or Wi-Fi/cellular handoff correctness. Those remain device checks.

## E2EE-00 design reference — future crypto/PWA behavior

Проект будущего UI, **без изменений интерфейса в E2EE-00**. Glisse, Midnight/Crystal/System, Full/Balanced/Reduced, JavaScript/CSS Modules и en/ru сохраняются. [Общая архитектура](../security/e2ee/architecture.md).

Узкий viewport: полноэкранный список и отдельный полноэкранный чат. Chat route/state интегрирован с browser history; Back возвращает список с прежней scroll position. Deep link после auth восстанавливает диалог, plaintext не в URL. Desktop сохраняет master/detail на общей модели данных; смена layout не создаёт второго crypto writer. Breakpoint по размеру, не user-agent.

Composer доступен с virtual keyboard: dynamic viewport units/VisualViewport capability handling, safe-area insets, scroll anchoring, отсутствие jumps от incoming events. Не перехватывать native iOS back/edge gestures. Swipe/long press имеют доступные button/menu и keyboard/screen-reader alternatives; long press не выполняет destructive действие автоматически. Touch targets/focus order проверяются на устройствах.

Glisse Full не пересоздаётся при каждом message/scroll; эффекты ограничены видимыми поверхностями. Balanced/Reduced работают без тяжёлого capture. Reduced-motion/transparency и явный выбор пользователя приоритетны; low-power/thermal режим может предложить reduced effects без смены темы/ослабления crypto. Key warnings/status должны читаться на всех темах.

Будущие UI состояния: locked vault, verify before send, key changed, missing history keys, offline queued, server-stored/device-delivered/read. HTTP201 не delivery на устройство. Тексты в общей localization strategy en/ru, пользовательский контент не переводится. Обычный flow показывает последствия verification/loss, не детали реализации криптографии.

Mobile WS может быть остановлен OS. При visible/pageshow/online — fresh auth/device-epoch check, HTTP cursor sync, WS с bounded exponential backoff+jitter. Wi-Fi↔cellular/duplicate connect не создают новый ratchet. Outbox retry тех же ciphertext bytes. navigator.onLine не доказательство reachability, background send/socket не гарантированы.

Manual acceptance: Android Chrome/Firefox и iOS Safari/PWA, portrait/landscape/keyboard/safe-area/back/deep-link/long-press/scroll/reduced/en+ru; desktop regression всех тем. Это будущие проверки. [PWA](pwa-architecture.md), [test plan](../security/e2ee/security-test-plan.md).

Механизмы: [CSS viewport units](https://www.w3.org/TR/css-values-4/#viewport-relative-lengths), [Visual Viewport](https://drafts.csswg.org/cssom-view/#visualViewport). Спецификация не означает одинаковое keyboard поведение в browsers.
