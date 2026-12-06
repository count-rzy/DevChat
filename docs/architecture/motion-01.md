# MOTION-01 — Living Liquid Glass

The owner-approved MOB-02 layout, branding and palette remain the foundation.
Motion is a frontend layer; it does not change authentication, message storage,
WebSocket contracts, dependencies or the E2EE architecture.

## Implementation

- `frontend/app/motion.css` defines duration, spring-like easing, stagger,
  press, theme colour transitions, skeletons, typing and scrollbar rules.
- Full adds Glisse optical lenses and slow transform/opacity highlights.
  Balanced uses shorter/smaller motion with native glass. Reduced disables
  decorative keyframes and uses essentially immediate transitions.
- OS reduced motion disables CSS animation/transitions and live arrival motion.
  Changing to Reduced cancels running Web Animations. Reduced transparency
  disables backdrop filters and scroll masks and selects opaque materials.
- The rail indicator and settings segmented thumbs move with transforms.
  Settings buttons support arrows/Home/End with roving keyboard focus. Compact
  auth controls remain native selects. Inputs and forms never depend on the
  effective glass level for their component identity.
- Dialog open/close and menu reveal animate opacity/transform. Dialog focus
  trapping and restoration remain active until dismissal completes. Successful
  profile-save/navigation teardown can still dismiss immediately.
- Arrival tracking uses a per-visible-conversation high-water message ID. Initial
  history, older pages, duplicate WS echoes, edits and reactions do not replay
  arrival animations. Reconnect batches use a capped stagger.
- Scroll handling uses passive observation and one scheduled measurement per
  frame. Edge fades are masks; the localized floating date is an absolute,
  noninteractive overlay. Connection notices and the latest-message button are
  overlays, so their appearance does not change history dimensions. Existing
  pagination, memory-only scroll/drafts and native scrolling remain in charge.
- Autofill uses the standard pseudo-class plus Chromium's text/inset-fill
  overrides, with no long-duration background-transition workaround.

## Verification and evidence

Run `npm test`, `npm run lint`, and `npm run build` from `frontend`.
`tools/motion-browser-regression.mjs` uses external Playwright, the installed
engines and a separately provisioned synthetic backend. Set `MOB_BASE_URL`,
`MOB_FIXTURE_PATH`, `MOB_EVIDENCE_DIR`, `MOB_PLAYWRIGHT_MODULE`,
`PLAYWRIGHT_BROWSERS_PATH` and optionally `MOB_CHROMIUM_EXECUTABLE`.
Never point synthetic accounts or mutation tests at the owner's database.

The motion gate covers EN/RU, desktop/mobile, Midnight/Crystal/System and all
levels; settings keyboard focus, auth field identity/values, edge fades/date,
new arrivals, reduced motion/transparency and Chromium forced autofill. It writes
screenshots, Chromium WebM recordings, Chrome-importable CDP traces and JSON
frame/long-task/layout-shift measurements into the private evidence directory.
`tools/record-motion.mjs` records two short synthetic interaction clips using
the same environment variables. A Playwright FFmpeg cache is required; it is
an external test tool and is not an application dependency.

The existing mobile browser suite separately exercises pagination, long press,
composer, history recovery and actual peer WebSocket updates.

Headless profiling is a local lab measurement, not a physical-device performance
guarantee. Real saved-credential autofill in Firefox, physical Android/iOS,
on-screen keyboards, GPU/OS-specific rendering and owner visual acceptance
remain manual checks. The reported green horizontal auth line was not reproduced
in the inspected production screenshots; its origin is unresolved. Do not
attribute it to Glisse or a browser/GPU defect without a reproduction.

Русский: motion добавлен поверх утверждённого MOB-02. Формы сохраняют DOM,
значения и фокус; история, пагинация и native scroll не заменены анимациями.
Full/Balanced/Reduced учитывают системные ограничения движения и прозрачности.
Синтетические browser-проверки и лабораторный profiling отделены от физических
устройств и визуальной приёмки владельцем. Зелёная линия не воспроизвелась,
причина не установлена. Записи/trace/данные остаются в ignored `.pqs-test/motion01/`.


## Local verification — 2026-12-06

Frontend15/15, lint and production build PASS. The motion candidate passed108
EN/RU auth preference combinations across Chromium/Firefox/WebKit,2 Chromium
forced-autofill cases,84 viewport cases (320–1920px), and all3 real HTTP/WS core
regressions (pagination, touch actions, peer updates, offline61-message recovery,
no duplicates, composer/drafts/Back/Forward). No API response fixtures were used.
The last focus/scrollbar/press/date/stagger refinements received a separate6/6
final-build check across all3 engines; earlier matrix evidence is not relabeled
as a fresh exhaustive run after those small changes.

Isolated Chromium151 profiling used6 samples (390/1366px ×3 levels),3 seconds
per sample, without parallel browser suites or video encoding. p95 frames were
16.8–17.0ms, maximum single frame50ms, CLS0 and long tasks0. Earlier concurrent
runs reached p95~50ms; both raw reports are retained. These measurements do not
establish physical-device or production performance.

Private evidence: `acceptance/browser-results.json`, `final/motion-results.json`,
`final-focus.json`, `final-build.json`, `isolated-profiling.json`,
`final/trace-{390,1366}.json`, `recordings/motion-{mobile,desktop}.webm`,
`final/green-line-scan.json`, and `review.html` under `.pqs-test/motion01/`.
Green-pixel scans of6 auth screenshots found only32–34px runs (branding), not a
long horizontal line; this does not identify the owner's original artifact.

Русский: автоматическая приёмка и отдельный profiling успешны в указанных
границах. Полная матрица относится к motion-кандидату; финальные небольшие
уточнения проверены отдельными6 случаями. Владелец визуально утвердил MOTION-01; физические устройства, настоящий Firefox autofill и причина
невоспроизведённой зелёной линии остаются открытыми.
