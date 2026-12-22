// External Playwright only. Provision a dedicated synthetic MOB database first.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { translations } from "../app/lib/translations.js";

const { chromium, firefox, webkit } = await import(process.env.MOB_PLAYWRIGHT_MODULE || "playwright");
const base = process.env.MOB_BASE_URL;
assert.equal(new URL(base).hostname, "127.0.0.1");
const fixture = JSON.parse(readFileSync(process.env.MOB_FIXTURE_PATH, "utf8"));
assert(fixture.alice.startsWith("mob01_"));
const evidence = process.env.MOB_EVIDENCE_DIR;
mkdirSync(evidence, { recursive: true });
const result = { apiFixtures: false, physicalDevice: false, cases: [], profiles: [], videos: [], errors: [] };
const engines = { chromium, firefox, webkit };
const primary = `[data-conversation-id="${fixture.primaryConversationId}"]`;
const settle = page => page.waitForTimeout(400);
async function choice(page, label, text) {
  await page.getByRole("dialog").getByRole("group", { name: label, exact: true }).getByRole("button", { name: text, exact: true }).click();
}
async function noOverflow(page) {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
}
try {
  for (const [engine, type] of Object.entries(engines)) {
    if (process.env.MOB_ENGINES && !process.env.MOB_ENGINES.split(",").includes(engine)) continue;
    const browser = await type.launch({ headless: true, ...(engine === "chromium" && process.env.MOB_CHROMIUM_EXECUTABLE ? { executablePath: process.env.MOB_CHROMIUM_EXECUTABLE } : {}) });
    try {
      for (const width of [390, 1366]) {
        const video = engine === "chromium";
        const context = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: width === 390, ...(video ? { recordVideo: { dir: evidence, size: { width, height: 900 } } } : {}) });
        await context.addInitScript(() => { localStorage.setItem("devchat-language", "en"); localStorage.setItem("devchat-glass-intensity", "full"); });
        const page = await context.newPage();
        page.on("pageerror", error => result.errors.push(String(error)));
        await page.goto(base + "/register");
        await page.locator("input[name=username]").fill("unsent_motion_draft");
        await page.locator("input[name=password]").fill("NeverSubmitted!2026");
        await page.locator("input[name=invite_code]").fill("UNSUBMITTED");
        await settle(page);
        await page.evaluate(() => { window.motionInput = document.querySelector("input[name=username]"); });
        for (const language of ["en", "ru"]) {
          const t = translations[language];
          await page.evaluate(value => { localStorage.setItem("devchat-language", value); dispatchEvent(new Event("devchat-language-change")); }, language);
          for (const level of ["full", "balanced", "reduced"]) for (const theme of ["midnight", "crystal", "system"]) {
            await page.getByLabel(t.appearance, { exact: true }).selectOption(theme);
            await page.getByLabel(t.glassIntensity, { exact: true }).selectOption(level);
            await page.locator("input[name=username]").focus();
            // OS System changes and programmatic preferences must preserve a focused field.
            await page.emulateMedia({ colorScheme: theme === "midnight" ? "dark" : "light" });
            assert(await page.evaluate(() => window.motionInput === document.activeElement));
            assert.equal(await page.locator("input[name=username]").inputValue(), "unsent_motion_draft");
            assert.equal(await page.locator("input[name=password]").inputValue(), "NeverSubmitted!2026");
            assert.equal(await page.locator("input[name=invite_code]").inputValue(), "UNSUBMITTED");
            await noOverflow(page);
            result.cases.push({ engine, width, language, theme, level, authValuesFocus: true });
          }
        }
        await page.getByLabel(translations.ru.appearance, { exact: true }).selectOption("midnight");
        await page.getByLabel(translations.ru.glassIntensity, { exact: true }).selectOption("full");
        await settle(page);
        await page.screenshot({ path: path.join(evidence, `${engine}-${width}-auth.png`) });
        if (engine === "chromium") {
          const probe = await context.newCDPSession(page);
          await probe.send("DOM.enable"); await probe.send("CSS.enable");
          const { root } = await probe.send("DOM.getDocument");
          const { nodeId } = await probe.send("DOM.querySelector", { nodeId: root.nodeId, selector: "input[name=username]" });
          await probe.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: ["autofill"] });
          await settle(page);
          const fill = await page.locator("input[name=username]").evaluate(node => ({ active: node.matches(":autofill"), shadow: getComputedStyle(node).boxShadow, panel: getComputedStyle(document.documentElement).getPropertyValue("--panel").trim() }));
          assert(fill.active); assert(fill.shadow.includes("1000px"), JSON.stringify(fill));
          result.cases.push({ engine, width, autofill: fill });
          await page.screenshot({ path: path.join(evidence, `${engine}-${width}-autofill.png`) });
          await probe.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: [] }); await probe.detach();
        }
        // Restore EN for the real sign-in and interaction capture.
        await page.evaluate(() => { localStorage.setItem("devchat-language", "en"); dispatchEvent(new Event("devchat-language-change")); });
        await page.goto(base + "/login");
        await page.locator("input[name=username]").fill(fixture.alice);
        await page.locator("input[name=password]").fill(fixture.password);
        await page.locator("form button[type=submit]").click();
        await page.locator(primary).waitFor();
        await page.locator(primary).click();
        const history = page.getByRole("log");
        await page.waitForFunction(() => document.querySelector('[role="log"]')?.getAttribute("aria-busy") === "false");
        const composer = page.locator("textarea[maxlength='4000']");
        await composer.fill("Motion draft stays here");
        await settle(page);
        let cdp;
        const trace = [];
        if (engine === "chromium") {
          cdp = await context.newCDPSession(page);
          cdp.on("Tracing.dataCollected", ({ value }) => trace.push(...value));
          await cdp.send("Tracing.start", { categories: "devtools.timeline,disabled-by-default-devtools.timeline.frame", transferMode: "ReportEvents" });
        }
        for (const language of ["en", "ru"]) {
          const t = translations[language];
          await page.evaluate(value => { localStorage.setItem("devchat-language", value); dispatchEvent(new Event("devchat-language-change")); }, language);
          await page.getByRole("button", { name: t.settings, exact: true }).filter({ visible: true }).first().click();
          await page.getByRole("dialog").waitFor();
          for (const level of ["full", "balanced", "reduced"]) {
            await choice(page, t.glassIntensity, t[{ full: "glassFull", balanced: "glassBalanced", reduced: "glassReduced" }[level]]);
            for (const theme of [t.themeMidnight, t.themeCrystal, t.themeSystem]) {
              await choice(page, t.appearance, theme);
              await settle(page);
              await noOverflow(page);
              assert.equal(await composer.inputValue(), "Motion draft stays here");
              assert(await page.getByRole("dialog").getByRole("button", { name: theme, exact: true }).evaluate(node => node === document.activeElement));
            }
            // Sample actual browser frames, long tasks and layout shifts during motion.
            if (engine === "chromium") {
              const profile = await page.evaluate(async () => {
                const frames = [], tasks = [], shifts = [];
                const longTasks = new PerformanceObserver(list => tasks.push(...list.getEntries().map(e => e.duration)));
                const layout = new PerformanceObserver(list => shifts.push(...list.getEntries().filter(e => !e.hadRecentInput).map(e => e.value)));
                longTasks.observe({ type: "longtask" }); layout.observe({ type: "layout-shift" });
                let last = performance.now(); const start = last;
                await new Promise(resolve => { function frame(now) { frames.push(now - last); last = now; if (now - start < 1200) requestAnimationFrame(frame); else resolve(); } requestAnimationFrame(frame); });
                longTasks.disconnect(); layout.disconnect(); frames.shift(); frames.sort((a,b) => a-b);
                return { frames: frames.length, p95FrameMs: frames[Math.floor(frames.length * .95)], maxFrameMs: frames.at(-1), longTasks: tasks, cls: shifts.reduce((a,b) => a+b,0), animatedProperties: [...new Set(document.getAnimations().flatMap(a => a.effect.getKeyframes().flatMap(Object.keys)))] };
              });
              assert.equal(profile.cls, 0);
              assert(!profile.animatedProperties.some(p => /filter/i.test(p)), "No animated filter/blur");
              result.profiles.push({ width, level, language, ...profile });
            }
          }
          // Roving keyboard focus follows the animated segment.
          const selected = page.getByRole("dialog").getByRole("group", { name: t.appearance, exact: true }).locator("button[aria-pressed=true]");
          await selected.focus(); await page.keyboard.press("ArrowRight");
          assert(await page.getByRole("dialog").locator("button[aria-pressed=true]").first().evaluate(node => node === document.activeElement));
          await page.getByRole("dialog").locator("summary").focus(); await page.keyboard.press("Tab");
          assert(await page.getByRole("dialog").getByRole("button", { name: t.cancel, exact: true }).evaluate(node => node === document.activeElement));
          await page.keyboard.press("Shift+Tab");
          assert(await page.getByRole("dialog").locator("summary").evaluate(node => node === document.activeElement));
          await page.keyboard.press("Escape");
          await page.getByRole("dialog").waitFor({ state: "detached" });
          await composer.focus();
        }
        await page.evaluate(() => { localStorage.setItem("devchat-glass-intensity", "full"); dispatchEvent(new Event("devchat-theme-change")); });
        await settle(page);
        await history.evaluate(el => { el.scrollTop -= 300; });
        await page.locator('[data-scroll-date][data-visible="true"]').waitFor();
        assert.equal(await history.getAttribute("data-edge-bottom"), "true");
        assert.equal(await history.getAttribute("data-edge-top"), "true");
        await page.getByRole("button", { name: new RegExp(translations.ru.latestMessages) }).click();
        await page.waitForFunction(() => { const el = document.querySelector('[role="log"]'); return el.scrollHeight - el.scrollTop - el.clientHeight < 5; });
        const csrf = await (await context.request.get("http://127.0.0.1:8000/api/accounts/csrf/")).json();
        await composer.focus();
        const response = await context.request.post(`http://127.0.0.1:8000/api/conversations/${fixture.primaryConversationId}/messages/`, { data: { content: `MOTION-01 ${engine} ${width} ${Date.now()}` }, headers: { "X-CSRFToken": csrf.csrfToken, Origin: base } });
        assert.equal(response.status(), 201);
        const { message } = await response.json();
        await page.locator(`[data-message-id="${message.id}"]`).waitFor();
        assert(await composer.evaluate(node => node === document.activeElement));
        const animatedOld = await page.locator(`[data-message-id]:not([data-message-id="${message.id}"])`).evaluateAll(nodes => nodes.filter(node => node.getAnimations().length).length);
        assert.equal(animatedOld, 0);
        await page.emulateMedia({ reducedMotion: "reduce" });
        await settle(page);
        assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
        if (cdp) {
          await page.emulateMedia({ reducedMotion: "no-preference" });
          await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-transparency", value: "reduce" }] });
          await page.waitForFunction(() => document.documentElement.dataset.glassIntensity === "reduced");
          assert.equal(await page.locator(".lg-glass").count(), 0);
          await cdp.send("Emulation.setEmulatedMedia", { features: [] });
          const complete = new Promise(resolve => cdp.once("Tracing.tracingComplete", resolve));
          await cdp.send("Tracing.end"); await complete;
          writeFileSync(path.join(evidence, `trace-${width}.json`), JSON.stringify({ traceEvents: trace }));
          await cdp.detach();
        }
        await page.screenshot({ path: path.join(evidence, `${engine}-${width}-chat.png`) });
        await context.close();
        if (video) result.videos.push(await page.video().path());
      }
      console.log(`${engine}: motion regression PASS`);
    } finally { await browser.close(); }
  }
  assert.equal(result.errors.length, 0, result.errors.join("\n")); result.result = "PASS";
} catch (error) { result.result = "FAIL"; result.failure = String(error.stack || error); throw error; }
finally { writeFileSync(path.join(evidence, "motion-results.json"), JSON.stringify(result, null, 2)); }
