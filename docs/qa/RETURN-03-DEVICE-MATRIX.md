# RETURN-03 — Browser and physical-device acceptance

Base: `234ab2fb41fedda0fbd2776ff6c08bf324cf7503`. This file distinguishes
desktop browser automation from physical Android acceptance. No physical-device
PASS is implied by viewport, touch, lifecycle or keyboard emulation.

**RU:** Desktop-движок с мобильным viewport не является Android-браузером.
Реальная клавиатура, ОС, энергосбережение и смена сети требуют устройства.

## Automated matrix

Observed desktop engines: **Chromium151.0.7922.34**, **Firefox162.0.1**.
The completed `mobile-final/browser-results.json` was retained across the stop:
28 viewport/locale/theme cases per engine, both core scenarios and zero page errors.
Runtime source is unchanged on resume; the fresh build and focused-suite provenance
are recorded in [reliability report](RETURN-03-RELIABILITY.md).

| Scenario | Chromium | Firefox | Evidence boundary |
|---|---|---|---|
| Desktop/mobile responsive layout | PASS (28/28) | PASS (28/28) | Widths320/360/390/430/768/1366/1920 × EN/RU × Midnight/Crystal |
| Touch navigation, actions and history | PASS | PASS | Desktop engine touch events; physical gestures separate |
| Virtual-keyboard-sized viewport | PASS | PASS | Resize to390x430, not an OS keyboard |
| Synthetic background/foreground and online/offline | PASS | PASS | visibility/pageshow events and browser network toggles, not OS suspend; gap61 recovered without duplicate IDs |
| Reduced motion and all effect levels | PASS | PASS | System × Full/Balanced/Reduced with reduced-motion emulation; saved preference retained. Reduced-transparency override additionally tested in Chromium only |
| Reliability regressions and session expiry | PASS (13/13 final scenarios) | PASS (13/13 final scenarios) | Full resumed attempt plus narrow harness-correction repeats on unchanged runtime; see report for individual provenance |

## Physical Android Chrome and Firefox — owner-run checklist

No attached physical Android device has been used by RETURN-03. Every row below
is **NOT RUN** until a tester records real hardware evidence. Use synthetic users
and an approved reachable test environment only; loopback on a phone is that phone,
not the workstation. Production deployment is not authorized by this checklist.

Before running, record candidate commit/build, browser version/channel, Android
version, device model, RAM, keyboard/IME, orientation, theme/effect level, locale,
test environment and network conditions. Keep credentials/messages out of public
screenshots and artifacts. A FAIL must include steps, expected/actual behavior
and a sanitized screenshot/video/log. Untested rows stay NOT RUN.

| Physical test / expected outcome | Android Chrome | Android Firefox |
|---|---|---|
| Invite/login/logout in EN/RU, browser saved credentials, reauthentication after actual session expiry | NOT RUN | NOT RUN |
| Portrait/landscape at actual screen size, long names/content; no horizontal overflow | NOT RUN | NOT RUN |
| Open/close real keyboard, IME composition/autocorrect, multiline input; composer and Send remain reachable | NOT RUN | NOT RUN |
| A newly selected edit/reply context survives an earlier send acknowledgement; typing stays disabled only while that send is pending | NOT RUN | NOT RUN |
| Conversation Back/Forward, native back gesture/button, long press/cancel/scroll; draft and history anchor retained without reload | NOT RUN | NOT RUN |
| Load older history and receive new messages while reading above bottom; no forced jump or duplicate | NOT RUN | NOT RUN |
| Wi-Fi off/on, Wi-Fi/cellular handoff, weak signal, airplane mode; reconnect and recover missed history | NOT RUN | NOT RUN |
| Send interrupted before acceptance and after acceptance; no automatic resend, retain uncertain draft, inspect history before manual retry | NOT RUN | NOT RUN |
| Home/background/foreground, screen lock/unlock, OS sleep/doze/battery saver; reauthenticate and reconcile on resume | NOT RUN | NOT RUN |
| OS tab discard/process death/reboot; document loss of memory-only drafts, no promise of durable outbox | NOT RUN | NOT RUN |
| Two devices/accounts: typing expires; only peer cursor produces Read; no device-delivery guarantee | NOT RUN | NOT RUN |
| Concurrent edit/delete/reactions and reconnect; deleted content stays deleted, newest preview retained | NOT RUN | NOT RUN |
| System reduced-motion, Full/Balanced/Reduced, both themes; readable controls and no form reset | NOT RUN | NOT RUN |
| Touch target reachability, focus/zoom, TalkBack basics, large text and keyboard focus | NOT RUN | NOT RUN |
| Logout/expired/revoked session in another tab: private history/API/WS inaccessible until authorized again | NOT RUN | NOT RUN |

**Stop conditions:** unexplained private-data exposure, lost draft after acknowledged
unrelated send, unrecovered history, persistent duplicate/reordering, unauthorized
HTTP/WS access or misleading read state. Do not bypass auth/CSRF/origin checks to
continue QA. Pillow and operational release blockers remain active.

**RU:** После настоящего прогона вписать PASS/FAIL и evidence для каждого браузера
отдельно. Незапущенные пункты не отмечать пройденными. Reload/выгрузка вкладки
могут уничтожить непостоянный черновик; фоновые доставка и соединение не гарантируются.
