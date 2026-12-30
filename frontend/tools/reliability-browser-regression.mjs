// Real synthetic HTTP/WS; deferred responses retain their actual server payload.
import assert from "node:assert/strict";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { translations } from "../app/lib/translations.js";

const engines = await import(process.env.MOB_PLAYWRIGHT_MODULE || "playwright");
const base = process.env.MOB_BASE_URL;
const api = process.env.MOB_API_URL;
for (const value of [base, api]) assert.equal(new URL(value).hostname, "127.0.0.1");
const fixture = JSON.parse(readFileSync(process.env.MOB_FIXTURE_PATH, "utf8"));
assert(fixture.alice.startsWith("mob01_") && fixture.bob.startsWith("mob01_"));
const evidence = process.env.MOB_EVIDENCE_DIR;
assert(evidence); mkdirSync(evidence, { recursive: true });
const t = translations.en;
const primary = `[data-conversation-id="${fixture.primaryConversationId}"]`;
const composer = page => page.locator("textarea[maxlength='4000']");
const bubble = (page, id) => page.locator(`[data-message-id="${id}"]`);
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const result = { phase: process.env.REL_PHASE || "final", physicalDevices: false, apiFixtures: false, networkFaultInjection: true, versions: {}, cases: [] };
const wanted = process.env.REL_CASES?.split(",");
let sequence = 0;
const text = label => `RETURN03 ${label} ${Date.now()} ${++sequence}`;

async function until(read, predicate, label, timeout = 6000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    if (predicate(await read())) return;
    await delay(50);
  }
  throw Error(label);
}
function deferred() { let resolve; const promise = new Promise(r => { resolve = r; }); return { promise, resolve }; }
async function deadline(promise, label) {
  let timer;
  try { return await Promise.race([promise, new Promise((_, reject) => { timer = setTimeout(() => reject(Error(label)), 15000); })]); }
  finally { clearTimeout(timer); }
}
async function mutate(context, suffix, data, method = "POST") {
  const csrf = await context.request.get(api + "/accounts/csrf/");
  assert.equal(csrf.status(), 200);
  const token = (await csrf.json()).csrfToken;
  const response = await context.request.fetch(api + suffix, { method, data, headers: { "X-CSRFToken": token, Origin: base } });
  assert(response.ok(), `${method} ${suffix}: ${response.status()}`);
  return response.json();
}
const send = async (context, content) => (await mutate(context, `/conversations/${fixture.primaryConversationId}/messages/`, { content })).message;
async function signIn(browser, username) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: "en" });
  const page = await context.newPage();
  await page.goto(base + "/login");
  await page.locator("input[name=username]").fill(username);
  await page.locator("input[name=password]").fill(fixture.password);
  await page.locator("form button[type=submit]").click();
  await page.waitForURL(base + "/");
  await page.locator(primary).waitFor();
  const storageState = await context.storageState();
  await context.close();
  return storageState;
}
async function expireSession(context) {
  assert(process.env.REL_PYTHON && process.env.REL_SESSION_HELPER, "Set isolated session-expiry helper");
  const cookie = (await context.cookies(api)).find(c => c.name === "sessionid"); assert(cookie);
  const expired = spawnSync(process.env.REL_PYTHON, ["-B", process.env.REL_SESSION_HELPER], { input: JSON.stringify({ session: cookie.value }), encoding: "utf8", windowsHide: true });
  assert.equal(expired.status, 0, expired.stderr);
  assert.equal((await context.request.get(api + "/accounts/me/")).status(), 401);
}
async function open(browser, storageState, width = 390) {
  const context = await browser.newContext({ storageState, viewport: { width, height: 844 }, hasTouch: width < 768, locale: "en" });
  await context.addInitScript(() => localStorage.setItem("devchat-language", "en"));
  const page = await context.newPage();
  const frames = []; const errors = []; const socketStats = { closed: 0 };
  page.on("pageerror", error => errors.push(String(error)));
  page.on("websocket", ws => {
    ws.on("framereceived", event => { try { frames.push(JSON.parse(event.payload)); } catch { /* non-JSON is not a receipt */ } });
    ws.on("close", () => { socketStats.closed++; });
  });
  await page.goto(base);
  await page.locator(primary).waitFor();
  if (width < 768) await page.locator(primary).click();
  await composer(page).waitFor();
  await page.waitForFunction(() => document.querySelector('[role="log"]')?.getAttribute("aria-busy") === "false");
  await page.getByText(t.realtimeConnected, { exact: true }).last().waitFor();
  await page.waitForLoadState("networkidle");
  return { context, page, frames, errors, socketStats };
}
async function holdSend(page, content) {
  const accepted = deferred(), release = deferred(), completed = deferred();
  let held = false;
  await page.route(`**/conversations/${fixture.primaryConversationId}/messages/`, async route => {
    if (process.env.REL_DEBUG) console.log("send route", route.request().method());
    if (route.request().method() !== "POST" || held) return route.continue();
    held = true;
    try {
      const response = await route.fetch();
      if (process.env.REL_DEBUG) console.log("accepted response", response.status());
      assert.equal(response.status(), 201);
      accepted.resolve((await response.json()).message);
      await release.promise;
      await route.fulfill({ response });
    } finally { completed.resolve(); }
  });
  const acknowledged = deferred();
  const observe = response => {
    if (response.url() === `${api}/conversations/${fixture.primaryConversationId}/messages/` && response.request().method() === "POST") acknowledged.resolve();
  };
  page.on("response", observe);
  await composer(page).fill(content);
  if (process.env.REL_DEBUG) console.log("deferred click begin");
  await page.getByRole("button", { name: t.sendMessage, exact: true }).click({ noWaitAfter: true });
  if (process.env.REL_DEBUG) console.log("deferred click returned");
  const message = await deadline(accepted.promise, "No accepted send reached deferred-response harness");
  return { message, async finish() { release.resolve(); await completed.promise; await deadline(acknowledged.promise, "Deferred response did not finish"); page.off("response", observe); await page.waitForTimeout(200); } };
}
async function chooseEdit(page, id) {
  const item = bubble(page, id);
  await item.scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
  await item.dispatchEvent("pointerdown", { pointerType: "touch", clientX: 50, clientY: 100 });
  await item.getByRole("group", { name: t.messageActions, exact: true }).waitFor({ timeout: 2000 });
  await item.dispatchEvent("pointerup", { pointerType: "touch", clientX: 50, clientY: 100 });
  await item.getByRole("button", { name: t.edit, exact: true }).click();
}

const cases = {
  async "idle-websocket"({ socketStats }) {
    const before = socketStats.closed;
    await delay(7000);
    assert.equal(socketStats.closed, before, "Idle Redis-backed socket disconnected before heartbeat");
  },
  async "pending-edit-context"({ context, page }) {
    const older = await send(context, text("edit target"));
    await bubble(page, older.id).waitFor();
    const held = await holdSend(page, text("first send"));
    try {
      // Typing is intentionally disabled during send, but message actions remain available.
      await chooseEdit(page, older.id);
      assert.equal(await composer(page).inputValue(), older.content);
      await held.finish();
      assert.equal(await composer(page).inputValue(), older.content, "Earlier send erased a newly selected edit");
      const rows = await (await context.request.get(`${api}/conversations/${fixture.primaryConversationId}/messages/`)).json();
      assert.equal(rows.messages.filter(m => m.id === held.message.id).length, 1);
    } finally { await held.finish().catch(() => {}); }
  },
  async "pending-navigation-context"({ context, page }) {
    const older = await send(context, text("cached edit target"));
    await bubble(page, older.id).waitFor();
    const held = await holdSend(page, text("send before navigation"));
    try {
      await chooseEdit(page, older.id);
      await page.goBack(); await page.locator("aside").waitFor();
      await page.locator("aside [data-conversation-id]").nth(3).click();
      await composer(page).waitFor();
      await held.finish();
      await page.goBack(); await page.locator(primary).click();
      assert.equal(await composer(page).inputValue(), older.content, "Send reply cleared cached edit after navigation");
    } finally { await held.finish().catch(() => {}); }
  },
  async "self-read"({ context, page, frames, peer }) {
    const message = await send(context, text("not read by peer"));
    await bubble(page, message.id).waitFor();
    const own = await mutate(context, `/conversations/${fixture.primaryConversationId}/read/`, { message_id: message.id });
    await delay(250);
    assert(!frames.some(f => f.type === "conversation.read" && f.message_id === message.id && f.user_id === message.sender.id), "Server echoed the viewer's own read event");
    assert.equal(await bubble(page, message.id).getByRole("img", { name: t.savedOnServer, exact: true }).count(), 1, "Own cursor claimed peer read");
    await mutate(peer, `/conversations/${fixture.primaryConversationId}/read/`, { message_id: message.id });
    await bubble(page, message.id).getByRole("img", { name: t.read, exact: true }).waitFor();
    assert.equal(own.conversation.id, fixture.primaryConversationId);
  },
  async "old-edit-preview"({ context, page }) {
    const older = await send(context, text("older"));
    const newest = await send(context, text("newest"));
    await bubble(page, newest.id).waitFor();
    const edited = text("older edited");
    await mutate(context, `/conversations/${fixture.primaryConversationId}/messages/${older.id}/`, { content: edited }, "PATCH");
    await bubble(page, older.id).getByText(edited, { exact: true }).waitFor();
    // The list is hidden on a mobile chat; Firefox's innerText omits hidden text.
    await until(() => page.locator(primary).textContent(), value => value.includes(newest.content), "Editing old history replaced latest preview");
  },
  async "cached-offline-navigation"({ context, page, peer }) {
    const ids = await page.locator("[data-message-id]").evaluateAll(nodes => nodes.map(n => n.dataset.messageId));
    assert(ids.length > 0);
    await composer(page).fill("retained offline draft");
    await page.goBack(); await page.locator("aside").waitFor();
    await context.setOffline(true);
    const failed = page.waitForEvent("requestfailed", { predicate: request => request.url().includes(`/conversations/${fixture.primaryConversationId}/messages/`) && request.method() === "GET" });
    await page.locator(primary).click();
    await failed; await delay(200);
    assert.equal(await composer(page).inputValue(), "retained offline draft");
    assert.equal(await page.locator(`[data-message-id="${ids.at(-1)}"]`).count(), 1, "Failed refresh discarded cached history");
    const recovered = await send(peer, text("cached offline recovery"));
    await context.setOffline(false);
    await bubble(page, recovered.id).waitFor();
    await page.locator('main [role="alert"]').waitFor({ state: "detached" });
  },
  async "late-send-after-delete"({ context, page }) {
    const held = await holdSend(page, text("delete before HTTP reply"));
    try {
      await bubble(page, held.message.id).waitFor();
      await mutate(context, `/conversations/${fixture.primaryConversationId}/messages/${held.message.id}/`, undefined, "DELETE");
      await bubble(page, held.message.id).getByText(t.deletedMessage, { exact: true }).waitFor();
      await held.finish(); await delay(100);
      assert.equal(await bubble(page, held.message.id).getByText(t.deletedMessage, { exact: true }).count(), 1, "Delayed HTTP reply resurrected deleted content");
    } finally { await held.finish().catch(() => {}); }
  },
  async "concurrent-operations"({ context, page, peer }) {
    const message = await send(context, text("concurrent"));
    const suffix = `/conversations/${fixture.primaryConversationId}/messages/${message.id}`;
    await Promise.all([mutate(context, suffix + "/reactions/", { emoji: "👍" }), mutate(peer, suffix + "/reactions/", { emoji: "👍" })]);
    await until(async () => (await (await context.request.get(`${api}/conversations/${fixture.primaryConversationId}/messages/`)).json()).messages.find(m => m.id === message.id)?.reactions[0]?.count, n => n === 2, "Concurrent reactions not saved");
    await mutate(context, suffix + "/", { content: text("edited concurrently") }, "PATCH");
    await mutate(context, suffix + "/", undefined, "DELETE");
    await bubble(page, message.id).getByText(t.deletedMessage, { exact: true }).waitFor();
    const csrf = (await (await peer.request.get(api + "/accounts/csrf/")).json()).csrfToken;
    const denied = await peer.request.post(api + suffix + "/reactions/", { data: { emoji: "👍" }, headers: { "X-CSRFToken": csrf, Origin: base } });
    assert.equal(denied.status(), 400);
    const state = (await (await context.request.get(`${api}/conversations/${fixture.primaryConversationId}/messages/`)).json()).messages.find(m => m.id === message.id);
    assert(state.deleted_at && state.content === "" && state.reactions.length === 0);
  },
  async "lost-response-no-auto-retry"({ context, page }) {
    const content = text("uncertain acceptance"); let posts = 0;
    await page.route(`**/conversations/${fixture.primaryConversationId}/messages/`, async route => {
      if (route.request().method() !== "POST") return route.continue();
      posts++;
      const response = await route.fetch(); assert.equal(response.status(), 201);
      await route.abort("failed");
    });
    await composer(page).fill(content); await page.getByRole("button", { name: t.sendMessage, exact: true }).click();
    const feedbackElement = page.locator('main [role="alert"]').last();
    await feedbackElement.waitFor({ state: "attached" });
    await delay(500);
    assert.equal(posts, 1, "Automatic retry of uncertain plaintext send");
    assert.equal(await composer(page).inputValue(), content);
    const state = await (await context.request.get(`${api}/conversations/${fixture.primaryConversationId}/messages/`)).json();
    assert.equal(state.messages.filter(m => m.content === content).length, 1);
    const feedback = (await feedbackElement.textContent()).replace(/\s+/g, " ");
    assert(feedback.trim(), "Application send feedback is empty");
    assert(await feedbackElement.isVisible(), "Mobile send feedback was hidden");
    await page.setViewportSize({ width: 390, height: 430 }); await composer(page).focus();
    const bounds = await composer(page).boundingBox();
    assert(bounds && bounds.y + bounds.height <= 431, "Error feedback hid the keyboard-sized composer");
    if (process.env.REL_DEBUG) console.log("uncertain-send feedback:", JSON.stringify(feedback));
    assert(!feedback.includes("could not be sent"), "Accepted-but-unconfirmed send was labeled as rejected");
    assert(feedback.includes(t.sendUnconfirmed));
    return { feedback };
  },
  async "network-failure-before-acceptance"({ context, page }) {
    const content = text("not accepted"); let posts = 0;
    await page.route(`**/conversations/${fixture.primaryConversationId}/messages/`, async route => {
      if (route.request().method() !== "POST") return route.continue();
      posts++; await route.abort("failed");
    });
    await composer(page).fill(content); await page.getByRole("button", { name: t.sendMessage, exact: true }).click();
    await page.locator('main [role="alert"]').getByText(t.sendUnconfirmed, { exact: true }).waitFor();
    assert.equal(await composer(page).inputValue(), content);
    await delay(300); assert.equal(posts, 1);
    const state = await (await context.request.get(`${api}/conversations/${fixture.primaryConversationId}/messages/`)).json();
    assert.equal(state.messages.filter(m => m.content === content).length, 0);
  },
  async "typing-expiry"({ page, browser, bob }) {
    const other = await open(browser, bob);
    try {
      await composer(other.page).fill("temporary typing");
      await page.getByText(t.typing, { exact: true }).waitFor();
      await other.context.setOffline(true);
      await page.getByText(t.typing, { exact: true }).waitFor({ state: "hidden", timeout: 6000 });
    } finally { await other.context.close(); }
  },
  async "session-expiry-reauth"({ page, context }) {
    await expireSession(context);
    await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));
    await page.waitForURL(/\/login(?:\?|$)/);
    await page.locator("input[name=username]").fill(fixture.alice);
    await page.locator("input[name=password]").fill(fixture.password);
    await page.locator("form button[type=submit]").click();
    // Reauthentication may preserve the authorized conversation deep link.
    await page.waitForURL(url => url.origin === new URL(base).origin && url.pathname === "/");
    await page.locator(primary).waitFor({ state: "attached" });
    await composer(page).waitFor();
    assert.equal((await context.request.get(api + "/accounts/me/")).status(), 200);
  },
  async "cached-session-denial"({ browser }) {
    const state = await signIn(browser, fixture.alice);
    const app = await open(browser, state);
    try {
      assert((await app.page.locator("[data-message-id]").count()) > 0);
      await app.page.goBack(); await app.page.locator("aside").waitFor();
      await expireSession(app.context);
      await app.page.locator(primary).click();
      await app.page.waitForURL(/\/login(?:\?|$)/);
      assert.equal(await app.page.locator("[data-message-id]").count(), 0);
      assert.equal((await app.context.request.get(`${api}/conversations/${fixture.primaryConversationId}/messages/`)).status(), 401);
    } finally { await app.context.close(); }
  },
};

try {
  for (const engine of (process.env.MOB_ENGINES || "chromium,firefox").split(",")) {
    assert(["chromium", "firefox"].includes(engine));
    const executablePath = process.env[`MOB_${engine.toUpperCase()}_EXECUTABLE`];
    const browser = await engines[engine].launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
    try {
      result.versions[engine] = browser.version();
      let alice = await signIn(browser, fixture.alice); const bob = await signIn(browser, fixture.bob);
      for (const [name, run] of Object.entries(cases)) {
        if (wanted && !wanted.includes(name)) continue;
        const app = await open(browser, alice);
        const peer = await browser.newContext({ storageState: bob });
        const row = { engine, name, status: "FAIL" };
        try {
          row.details = await run({ ...app, peer, browser, bob });
          assert.deepEqual(app.errors, []);
          row.status = "PASS";
        } catch (error) {
          row.error = String(error.stack || error);
          await app.page.screenshot({ path: path.join(evidence, engine + "-" + name + ".png") }).catch(() => {});
        } finally { await app.context.close(); await peer.close(); }
        result.cases.push(row); console.log(`${engine}: ${name} ${row.status}`);
        // Preserve completed case evidence even if a later browser/process is stopped.
        writeFileSync(path.join(evidence, "reliability-results.json"), JSON.stringify(result, null, 2));
        if (name === "session-expiry-reauth") alice = await signIn(browser, fixture.alice);
      }
    } finally { await browser.close(); }
  }
} catch (error) {
  result.failure = String(error.stack || error);
  throw error;
} finally {
  const requestedEngines = (process.env.MOB_ENGINES || "chromium,firefox").split(",");
  const requestedCases = Object.keys(cases).filter(name => !wanted || wanted.includes(name));
  const complete = requestedEngines.every(engine => result.versions[engine]
    && requestedCases.every(name => result.cases.some(row => row.engine === engine && row.name === name)));
  result.result = !result.failure && requestedCases.length && complete
    && result.cases.every(row => row.status === "PASS") ? "PASS" : "FAIL";
  writeFileSync(path.join(evidence, "reliability-results.json"), JSON.stringify(result, null, 2));
}
if (result.result !== "PASS") process.exitCode = 1;
