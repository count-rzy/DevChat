// Short owner-review clips, using only the isolated synthetic browser fixture.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, copyFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { translations } from "../app/lib/translations.js";
const { chromium } = await import(process.env.MOB_PLAYWRIGHT_MODULE || "playwright");
const base = process.env.MOB_BASE_URL;
assert.equal(new URL(base).hostname, "127.0.0.1");
const fixture = JSON.parse(readFileSync(process.env.MOB_FIXTURE_PATH, "utf8"));
assert(fixture.alice.startsWith("mob01_") && fixture.bob.startsWith("mob01_"));
const evidence = process.env.MOB_EVIDENCE_DIR;
mkdirSync(evidence, { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: process.env.MOB_CHROMIUM_EXECUTABLE });
const t = translations.en;
const clips = [];
async function login(context, username) {
  const page = await context.newPage();
  await page.goto(base + "/login");
  await page.locator("input[name=username]").fill(username);
  await page.locator("input[name=password]").fill(fixture.password);
  await page.locator("form button[type=submit]").click();
  const primary = page.locator(`[data-conversation-id="${fixture.primaryConversationId}"]`);
  await primary.waitFor(); await primary.click();
  await page.waitForFunction(() => document.querySelector('[role="log"]')?.getAttribute("aria-busy") === "false");
  await page.evaluate(() => { localStorage.setItem("devchat-language", "en"); dispatchEvent(new Event("devchat-language-change")); });
  return page;
}
try {
  const peer = await browser.newContext();
  const bob = await login(peer, fixture.bob);
  for (const width of [390, 1366]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: width < 768, recordVideo: { dir: evidence, size: { width, height: 900 } } });
    await context.addInitScript(() => {
      localStorage.setItem("devchat-language", "en"); localStorage.setItem("devchat-theme", "midnight"); localStorage.setItem("devchat-glass-intensity", "full");
    });
    const page = await login(context, fixture.alice);
    const pause = ms => page.waitForTimeout(ms);
    await pause(500);
    await bob.locator("textarea[maxlength='4000']").fill("Typing for the motion recording");
    await page.locator(".motion-typing").waitFor(); await pause(700);
    const text = `Living Liquid Glass ${width} ${Date.now()}`;
    await bob.locator("textarea[maxlength='4000']").fill(text);
    await bob.getByRole("button", { name: t.sendMessage, exact: true }).click();
    const bubble = page.locator("[data-message-id]").filter({ has: page.getByText(text, { exact: true }) });
    await bubble.waitFor(); await pause(600);
    if (width < 768) await bubble.getByRole("button", { name: t.messageActions, exact: true }).click();
    else await bubble.hover();
    await bubble.getByRole("button", { name: t.addReaction, exact: true }).click(); await pause(500);
    await bubble.getByRole("button", { name: t.reactWith.replace("{emoji}", "\u{1f44d}"), exact: true }).click(); await pause(500);
    await page.getByRole("log").evaluate(el => { el.scrollTop -= 450; }); await pause(700);
    await page.getByRole("button", { name: new RegExp(t.latestMessages) }).click(); await pause(500);
    await page.locator("textarea[maxlength='4000']").fill("Draft and focus stay in place");
    await context.setOffline(true); await page.getByText(t.offlineDraft, { exact: true }).last().waitFor(); await pause(600);
    await context.setOffline(false); await pause(2000);
    await page.getByRole("button", { name: t.settings, exact: true }).filter({ visible: true }).first().click(); await pause(500);
    await page.getByRole("dialog").getByRole("button", { name: t.themeCrystal, exact: true }).click(); await pause(600);
    await page.screenshot({ path: path.join(evidence, `settings-${width}-crystal.png`) });
    await page.getByRole("dialog").getByRole("button", { name: t.themeMidnight, exact: true }).click(); await pause(600);
    await page.screenshot({ path: path.join(evidence, `settings-${width}-midnight.png`) });
    await page.keyboard.press("Escape"); await pause(500);
    assert.equal(await page.locator("textarea[maxlength='4000']").inputValue(), "Draft and focus stay in place");
    if (width < 768) {
      await page.getByRole("button", { name: t.backToConversations, exact: true }).click(); await pause(500);
      await page.locator(`[data-conversation-id="${fixture.primaryConversationId}"]`).click(); await pause(500);
    }
    await context.close();
    const file = path.join(evidence, `motion-${width < 768 ? "mobile" : "desktop"}.webm`);
    copyFileSync(await page.video().path(), file); clips.push(file);
  }
  await peer.close();
  writeFileSync(path.join(evidence, "recordings.json"), JSON.stringify({ clips, synthetic: true }, null, 2));
  console.log("PASS: two synthetic interaction recordings");
} finally { await browser.close(); }
