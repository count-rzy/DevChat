# Mobile-first architecture

Проект будущего UI, **без изменений интерфейса в E2EE-00**. Glisse, Midnight/Crystal/System, Full/Balanced/Reduced, JavaScript/CSS Modules и en/ru сохраняются. [Общая архитектура](../security/e2ee/architecture.md).

Узкий viewport: полноэкранный список и отдельный полноэкранный чат. Chat route/state интегрирован с browser history; Back возвращает список с прежней scroll position. Deep link после auth восстанавливает диалог, plaintext не в URL. Desktop сохраняет master/detail на общей модели данных; смена layout не создаёт второго crypto writer. Breakpoint по размеру, не user-agent.

Composer доступен с virtual keyboard: dynamic viewport units/VisualViewport capability handling, safe-area insets, scroll anchoring, отсутствие jumps от incoming events. Не перехватывать native iOS back/edge gestures. Swipe/long press имеют доступные button/menu и keyboard/screen-reader alternatives; long press не выполняет destructive действие автоматически. Touch targets/focus order проверяются на устройствах.

Glisse Full не пересоздаётся при каждом message/scroll; эффекты ограничены видимыми поверхностями. Balanced/Reduced работают без тяжёлого capture. Reduced-motion/transparency и явный выбор пользователя приоритетны; low-power/thermal режим может предложить reduced effects без смены темы/ослабления crypto. Key warnings/status должны читаться на всех темах.

Будущие UI состояния: locked vault, verify before send, key changed, missing history keys, offline queued, server-stored/device-delivered/read. HTTP201 не delivery на устройство. Тексты в общей localization strategy en/ru, пользовательский контент не переводится. Обычный flow показывает последствия verification/loss, не детали реализации криптографии.

Mobile WS может быть остановлен OS. При visible/pageshow/online — fresh auth/device-epoch check, HTTP cursor sync, WS с bounded exponential backoff+jitter. Wi-Fi↔cellular/duplicate connect не создают новый ratchet. Outbox retry тех же ciphertext bytes. navigator.onLine не доказательство reachability, background send/socket не гарантированы.

Manual acceptance: Android Chrome/Firefox и iOS Safari/PWA, portrait/landscape/keyboard/safe-area/back/deep-link/long-press/scroll/reduced/en+ru; desktop regression всех тем. Это будущие проверки. [PWA](pwa-architecture.md), [test plan](../security/e2ee/security-test-plan.md).

Механизмы: [CSS viewport units](https://www.w3.org/TR/css-values-4/#viewport-relative-lengths), [Visual Viewport](https://drafts.csswg.org/cssom-view/#visualViewport). Спецификация не означает одинаковое keyboard поведение в browsers.
