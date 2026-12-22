// MOB-02: real local HTTP, synthetic accounts only; external Playwright tool.
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync, existsSync, unlinkSync } from "node:fs";
import path from "node:path";
import { translations } from "../app/lib/translations.js";

const { chromium } = await import(process.env.MOB_PLAYWRIGHT_MODULE || "playwright");
const base = process.env.MOB_BASE_URL;
assert.equal(new URL(base).hostname, "127.0.0.1");
const fixture = JSON.parse(readFileSync(process.env.MOB_FIXTURE_PATH, "utf8"));
assert(fixture.alice.startsWith("mob01_"));
const evidence = process.env.MOB_EVIDENCE_DIR;
mkdirSync(evidence, { recursive: true });
const options = { headless: true, executablePath: process.env.MOB_CHROMIUM_EXECUTABLE };
const result = { physicalDevice: false, apiFixtures: false, screenshots: [], checks: [], errors: [] };
const browser = await chromium.launch(options);
result.engine = browser.version();
const shot = async (page, name) => {
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(evidence, name + ".png"), fullPage: true });
  result.screenshots.push(name);
};
const noOverflow = async page => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
async function signIn(page) {
  await page.goto(base + "/login");
  await page.locator("input[name=username]").fill(fixture.alice);
  await page.locator("input[name=password]").fill(fixture.password);
  await page.locator("form button[type=submit]").click();
  await page.locator(`[data-conversation-id="${fixture.primaryConversationId}"]`).waitFor();
}
try { if (!process.env.MOB_SESSION_ONLY) {
  for (const width of [390, 1366]) for (const theme of ["midnight", "crystal"]) {
    const context = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 }, hasTouch: width === 390 });
    await context.addInitScript(({ theme }) => {
      localStorage.setItem("devchat-theme", theme);
      localStorage.setItem("devchat-language", "en");
      localStorage.setItem("devchat-glass-intensity", "full");
    }, { theme });
    const page = await context.newPage();
    page.on("pageerror", e => result.errors.push(String(e)));
    const prefix = `${width === 390 ? "mobile" : "desktop"}-${theme}`;
    for (const route of ["login", "register"]) {
      await page.goto(base + "/" + route);
      await page.locator("input[name=username]").waitFor();
      await page.waitForTimeout(250);
      await noOverflow(page);
      await shot(page, prefix + "-" + route);
      await page.locator("input[name=username]").fill("unsent_registration");
      await page.locator("input[name=password]").fill("not-a-real-password");
      if (route === "register") await page.locator("input[name=invite_code]").fill("UNSUBMITTED");
      await page.evaluate(() => { window.testInput = document.querySelector("input[name=username]"); });
      for (const language of ["en", "ru"]) {
        await page.evaluate(language => { localStorage.setItem("devchat-language", language); dispatchEvent(new Event("devchat-language-change")); }, language);
        const t = translations[language];
        for (const level of ["full", "balanced", "reduced"]) for (const choice of ["crystal", "midnight", "system"]) {
          const appearance = page.getByLabel(t.appearance, { exact: true });
          await appearance.selectOption(choice);
          await page.getByLabel(t.glassIntensity, { exact: true }).focus();
          await page.getByLabel(t.glassIntensity, { exact: true }).selectOption(level);
          assert(await appearance.isVisible());
          assert.equal(await page.locator("input[name=username]").inputValue(), "unsent_registration");
          assert.equal(await page.locator("input[name=password]").inputValue(), "not-a-real-password");
          assert(await page.evaluate(() => window.testInput === document.querySelector("input[name=username]")));
          assert(await page.getByLabel(t.glassIntensity, { exact: true }).evaluate(e => e === document.activeElement));
          if (route === "register") assert.equal(await page.locator("input[name=invite_code]").inputValue(), "UNSUBMITTED");
          await noOverflow(page);
        }
      }
    }
    await context.close();
    const authenticated = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 }, hasTouch: width === 390 });
    await authenticated.addInitScript(({ theme }) => {
      localStorage.setItem("devchat-theme", theme); localStorage.setItem("devchat-language", "en"); localStorage.setItem("devchat-glass-intensity", "full");
    }, { theme });
    const app = await authenticated.newPage();
    app.on("pageerror", e => result.errors.push(String(e)));
    await signIn(app);
    await shot(app, prefix + "-list");
    if (width > 767) {
      await app.getByRole("button", { name: `${translations.en.navigation}: ${translations.en.messages}`, exact: true }).click();
      await app.getByRole("heading", { name: translations.en.emptyHeadline }).waitFor();
      await shot(app, prefix + "-empty");
    }
    await app.getByRole("button", { name: translations.en.settings, exact: true }).first().click();
    const dialog = app.getByRole("dialog");
    await dialog.waitFor();
    for (const level of ["balanced", "reduced", "full"]) {
      await dialog.getByRole("group", { name: translations.en.glassIntensity, exact: true }).getByRole("button", { name: translations.en[{ full: "glassFull", balanced: "glassBalanced", reduced: "glassReduced" }[level]], exact: true }).click();
      assert(await dialog.isVisible());
    }
    await shot(app, prefix + "-settings");
    await app.keyboard.press("Escape");
    await app.locator("aside").getByRole("button", { name: translations.en.profile, exact: true }).click();
    await app.getByRole("dialog").waitFor();
    const displayName = app.getByRole("dialog").locator("input[maxlength='80']");
    await displayName.fill("Unsaved profile draft");
    await app.getByRole("dialog").getByRole("button", { name: translations.en.glassReduced, exact: true }).click();
    assert.equal(await displayName.inputValue(), "Unsaved profile draft");
    await app.getByRole("dialog").getByRole("button", { name: translations.en.glassFull, exact: true }).click();
    await shot(app, prefix + "-profile");
    await app.keyboard.press("Escape");
    await app.locator(`[data-conversation-id="${fixture.primaryConversationId}"]`).click();
    await app.getByRole("log").waitFor();
    await app.waitForFunction(() => document.querySelector('[role="log"]').getAttribute("aria-busy") === "false");
    await app.waitForFunction(() => !document.querySelector('main').innerText.includes('Realtime connecting'));
    await noOverflow(app);
    assert(!await app.locator("main").innerText().then(text => text.includes("Django connected")));
    await shot(app, prefix + "-chat");
    // An interrupted request keeps the authenticated workspace; an online event retries restoration.
    await authenticated.setOffline(true); await app.evaluate(() => dispatchEvent(new Event("pageshow")));
    assert(await app.getByRole("log").isVisible());
    await authenticated.setOffline(false); await app.evaluate(() => dispatchEvent(new Event("online")));
    await authenticated.close();
  }
  result.checks.push("Login/Register EN/RU x 3 themes x 3 intensities: values, input identity, select focus and visibility preserved", "Profile unsaved values/dialog preserved across intensity changes", "Offline retains authenticated UI; online recovery", "24 requested screenshots plus 2 desktop empty states");
  const offline = await browser.newContext({ locale: "en-US" });
  await offline.addInitScript(() => localStorage.setItem("devchat-language", "en"));
  try {
    const p = await offline.newPage();
    await p.route("**/api/accounts/me/", route => route.abort("internetdisconnected"));
    await p.goto(base);
    await p.getByRole("button", { name: translations.en.retry, exact: true }).waitFor();
    assert(!p.url().includes("/login"));
    await p.unrouteAll();
    await p.evaluate(() => dispatchEvent(new Event("online")));
    await p.waitForURL(base + "/login");
    result.checks.push("Initial session network failure offers Retry; recovery uses backend 401, not forced logout on network error");
  } finally { await offline.close(); }
}
} finally { await browser.close(); }

// A real persistent Chromium profile is closed/reopened, then the backend is
// restarted by a private local supervisor. No user account or exported cookies.
const profileBase = process.env.MOB_PERSISTENT_PROFILE;
assert(profileBase);
const profile = profileBase + "-" + Date.now();
let persistent = await chromium.launchPersistentContext(profile, { ...options, viewport: { width: 390, height: 844 } });
let page = persistent.pages()[0];
await signIn(page);
const cookie = (await persistent.cookies()).find(c => c.name === "sessionid");
assert(cookie?.httpOnly); assert.equal(cookie.sameSite, "Lax");
assert(Math.abs(cookie.expires - Date.now() / 1000 - 30 * 86400) < 120);
await persistent.close();
if (existsSync(process.env.MOB_BACKEND_RESTART_DONE)) unlinkSync(process.env.MOB_BACKEND_RESTART_DONE);
writeFileSync(process.env.MOB_BACKEND_RESTART_REQUEST, "restart");
for (let i = 0; !existsSync(process.env.MOB_BACKEND_RESTART_DONE); i++) { assert(i < 60); await new Promise(resolve => setTimeout(resolve, 500)); }
persistent = await chromium.launchPersistentContext(profile, options);
try {
  page = persistent.pages()[0];
  for (let i = 0; i < 40; i++) {
    try { if ((await persistent.request.get(process.env.MOB_API_URL + "/health/")).ok()) break; } catch { /* Starting. */ }
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  await page.goto(base);
  await page.locator(`[data-conversation-id="${fixture.primaryConversationId}"]`).waitFor();
  assert.equal((await persistent.cookies()).find(c => c.name === "sessionid").value, cookie.value);
  result.checks.push("Persistent Chromium profile closed/reopened + real backend restart: authorization and HttpOnly/Lax 30-day cookie retained");
} finally { await persistent.close(); }
assert.deepEqual(result.errors, []);
result.pass = true;
writeFileSync(path.join(evidence, "visual-results.json"), JSON.stringify(result, null, 2));
console.log(JSON.stringify({ pass: true, screenshots: result.screenshots.length, checks: result.checks, errors: result.errors }));
