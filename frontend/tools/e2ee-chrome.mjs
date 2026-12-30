// Run only from frontend against the dedicated local PostgreSQL fixture.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { pathToFileURL } from "node:url";

const { chromium } = await import(pathToFileURL(process.env.PW_MODULE));
const origin = "http://127.0.0.1:28462";
const contexts = new Set();
const report = { checks: [], regressions: [], consoleErrors: 0, resourceErrors: 0, pageErrors: 0, requests: 0, plaintext: false };
const tests = [randomUUID(), randomUUID(), randomUUID()];
const phrase = randomUUID();
const attempts = [];
const check = (label, condition) => {
  assert.ok(condition, label);
  report.checks.push(label);
  console.log("PASS", label);
};
const regression = (label, condition) => {
  assert.ok(condition, label);
  report.regressions.push(label);
  console.log("REGRESSION PASS", label);
};
const spawnChild = (file, args, env = {}) => spawn(file, args, {
  windowsHide: true, env: { ...process.env, ...env }, stdio: ["pipe", "pipe", "inherit"],
});
async function finish(child, command) {
  if (!child || child.exitCode !== null) return;
  const done = once(child, "exit");
  child.stdin.end(command + "\n");
  await done;
}
const fixture = spawnChild(process.env.GATE_PYTHON, ["-B", "-u", "tools/e2ee-fixture.py"]);
const output = createInterface({ input: fixture.stdout })[Symbol.asyncIterator]();
let server;
let config;
async function query(command) {
  fixture.stdin.write(JSON.stringify(command) + "\n");
  return JSON.parse((await output.next()).value);
}

async function login(context, username) {
  const csrf = await context.request.get(origin + "/api/accounts/csrf/");
  const r = await context.request.post(origin + "/api/accounts/login/", {
    data: { username, password: config.password },
    headers: { "X-CSRFToken": (await csrf.json()).csrfToken, Origin: origin },
  });
  assert.equal(r.status(), 200);
}

async function open(username, fresh, otherTab, expectedError = null, passphrase = phrase) {
  const context = otherTab || await chromium.launchPersistentContext(join(config.state, username), {
    headless: true, channel: "chrome", locale: username === "hp" ? "en-US" : "ru-RU",
  });
  contexts.add(context);
  report.chrome = context.browser().version();
  const page = otherTab ? await context.newPage() : context.pages()[0] || await context.newPage();
  page.setDefaultTimeout(15000);
  page.on("console", message => {
    if (message.type() === "error") {
      report.consoleErrors++;
      if (message.text().startsWith("Failed to load resource")) report.resourceErrors++;
    }
    if (tests.some(text => message.text().includes(text))) report.plaintext = true;
  });
  page.on("pageerror", error => { report.pageErrors++; console.error("pageerror", error.name); });
  page.on("request", req => {
    if (!req.url().startsWith(origin + "/api/")) return;
    report.requests++;
    const body = req.postData() || "";
    if (tests.some(text => body.includes(text))) report.plaintext = true;
    if (req.url().endsWith("/message/")) attempts.push(body);
  });
  page.on("response", r => {
    if (r.url().includes("/api/e2ee/") && r.status() >= 400) console.log("HTTP", r.status(), new URL(r.url()).pathname);
  });
  if (!otherTab) await login(context, username);
  await page.goto(origin + "/encrypted?conversation=" + config.cid, { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.fill("[name=passphrase]", passphrase);
  if (fresh) {
    await page.fill("[name=password]", config.password);
    await page.check("[name=register]");
  }
  await page.click("#unlock");
  await page.waitForSelector("main #initialize, main #resume, main p[data-error]");
  if (await page.locator("main p[data-error]").count()) console.log("UI unlock", await page.locator("main p[data-error]").getAttribute("data-error"));
  if (!otherTab) {
    const errors = page.locator("main p[data-error]");
    assert.equal(await errors.count() ? await errors.getAttribute("data-error") : null, expectedError);
  }
  return { context, page };
}

async function act(actor, id, input) {
  const { page } = actor;
  if (input) await page.fill("input[name=value]", input);
  await page.click("#" + id);
  await page.waitForSelector('main [aria-busy="false"]');
  if (await page.locator("main p[data-error]").count()) console.log("UI", id, await alert(actor));
}

async function close(actor) {
  await actor.context.close();
  contexts.delete(actor.context);
}

async function loseResponse(actor, path) {
  const route = "**/conversations/" + config.cid + "/" + path + "/";
  let lost = false;
  await actor.page.route(route, async intercepted => {
    const response = await intercepted.fetch();
    lost = response.status() === 200;
    if (path === "message" && lost) {
      const retry = await intercepted.fetch();
      const first = await response.json();
      const second = await retry.json();
      report.duplicate = retry.status() === 200 && first.id === second.id && first.digest === second.digest;
    }
    await intercepted.abort("failed");
  }, { times: 1 });
  return () => lost;
}

const fingerprint = actor => actor.page.locator("#fingerprint").innerText();
const texts = actor => actor.page.locator("li span").allTextContents();
const alert = actor => actor.page.locator("main p[data-error]").getAttribute("data-error");
try {
  config = JSON.parse((await output.next()).value);
  server = spawnChild(process.execPath, ["tools/e2ee-next.mjs"], {
    NEXT_PUBLIC_API_URL: "/api", NEXT_PUBLIC_DEVCHAT_E2EE: "isolated",
    NEXT_TELEMETRY_DISABLED: "1", FIXTURE_PORT: String(config.port),
  });
  let ready = false;
  for await (const line of createInterface({ input: server.stdout })) {
    if (line === "READY") { ready = true; server.stdout.resume(); break; }
  }
  assert.ok(ready);
  console.log("Synthetic Django and Next ready");
  let a = await open("hp", true);
  let b = await open("second", true);
  check("EN/RU enrollment", (await b.page.locator("#initialize").innerText()).includes("группу"));
  const tab = await open("hp", false, a.context);
  check("second tab denied", await alert(tab) === "tab");
  await tab.page.close();
  await act(a, "initialize");
  await act(b, "initialize");
  const [one, two] = await Promise.all([fingerprint(a), fingerprint(b)]);
  check("two MLS identities and no composer before verification", one && two && one !== two &&
    !await a.page.locator("#send").count() && !await b.page.locator("#send").count());
  await act(a, "verify", one);
  check("mismatched fingerprint blocked", await alert(a) === "identity" && !await a.page.locator("#send").count());
  await act(a, "verify", two);
  await act(b, "verify", one);
  const lost = await loseResponse(a, "message");
  await act(a, "send", tests[0]);
  check("lost 200 ACK leaves persistent outbox", lost() && await a.page.locator("#pending").count());
  await close(a);
  a = await open("hp", false);
  check("Chrome restart preserves sender identity and verification", await fingerprint(a) === one &&
    await a.page.locator("#verified").count() && (await texts(a))[0] === tests[0]);
  await act(b, "resume");
  await act(b, "resume");
  check("ordered receive once", JSON.stringify(await texts(b)) === JSON.stringify([tests[0]]));
  check("same ciphertext retry returned original receipt", report.duplicate && attempts.length === 1 && !report.plaintext);
  const lostCommit = await loseResponse(b, "activate");
  await act(b, "rotate");
  check("lost activation ACK after durable SDK commit", lostCommit() && !await b.page.locator("#send").count());
  await close(b);
  b = await open("second", false);
  check("activation recovery and receiver identity", await fingerprint(b) === two &&
    await b.page.locator('[data-epoch="2"]').count() && (await texts(b))[0] === tests[0]);
  const lostPrepare = await loseResponse(b, "prepare");
  await act(b, "rotate");
  regression("lost prepare response retains recovery intent and stops sending", lostPrepare() &&
    !await b.page.locator("#send").count());
  await close(b);
  b = await open("second", false);
  regression("restart aborts uncommitted reservation without advancing epoch", await fingerprint(b) === two &&
    await b.page.locator('[data-epoch="2"]').count() && await b.page.locator("#verified").count());
  await act(a, "resume");
  await act(b, "send", tests[1]);
  await a.page.route("**/conversations/" + config.cid + "/events/", async route => {
    const response = await route.fetch();
    const page = await response.json();
    assert.ok(page.events.length);
    page.events[0].digest = "0".repeat(64);
    await route.fulfill({ response, json: page });
  }, { times: 1 });
  await act(a, "resume");
  regression("contradiction hides verified state and composer", await alert(a) === "conflict" &&
    !await a.page.locator("#send, #verified, #rotate").count());
  await close(a);
  a = await open("hp", false, null, "conflict");
  regression("quarantine survives restart", !await a.page.locator("#send").count() &&
    await a.page.locator("#resume").isDisabled());
  await act(a, "recheck");
  regression("explicit recheck against original log restores pins", await fingerprint(a) === one &&
    await a.page.locator("#verified").count());
  check("reply in new epoch", (await texts(a))[1] === tests[1]);
  await a.context.setOffline(true);
  await act(a, "send", tests[2]);
  check("offline attempt retained", await a.page.locator("#pending").count());
  await a.context.setOffline(false);
  const beforeDrop = attempts.length;
  await a.page.route("**/conversations/" + config.cid + "/message/", route => route.abort(), { times: 1 });
  await act(a, "resume");
  regression("request dropped before server admission", attempts.length === beforeDrop + 1 &&
    await a.page.locator("#pending").count() && (await query(tests)).messages === 2);
  await close(a);
  a = await open("hp", false);
  regression("client retried original sealed bytes after restart", attempts.length === beforeDrop + 2 &&
    attempts.at(-1) === attempts.at(-2) && !await a.page.locator("#pending").count());
  await act(b, "resume");
  check("both histories agree", [await texts(a), await texts(b)].every(values =>
    JSON.stringify(values) === JSON.stringify(tests)));
  const stored = await query(tests);
  check("one group, single claim, two devices", stored.groups === 1 && stored.claims === 1 &&
    stored.devices === 2 && stored.hp === "hp" && stored.published >= 2);
  check("server ciphertext only and no legacy writes", stored.only_ciphertext && !stored.plaintext &&
    !report.plaintext && stored.legacy === 0 && stored.messages === 3);
  check("one publication per operation, both cursors durable", stored.events === 5 && stored.ack.every(n => n === 5));
  regression("aborted prepare remains a tombstone without a pending reservation", stored.aborted === 1 && stored.prepared === 0);
  const sealed = await b.page.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const r = indexedDB.open("devchat-mls-v1-2");
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
    const rows = name => new Promise((resolve, reject) => {
      const r = db.transaction(name).objectStore(name).getAll();
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
    const archive = await rows("history");
    const vault = await rows("vault");
    db.close();
    return archive.length === 3 && vault.length === 1 && [...vault, ...archive].every(row =>
      row.data instanceof ArrayBuffer && row.iv.length === 12 &&
      Object.keys(row).every(k => ["iv", "data", "semantic", "salt"].includes(k)));
  });
  check("encrypted local history and wrapped vault", sealed);
  await a.page.reload({ waitUntil: "domcontentloaded" });
  await a.page.fill("[name=passphrase]", phrase);
  await a.page.click("#unlock");
  await a.page.locator("#verified").waitFor();
  regression("application reload retains fingerprint and exactly-once history", await fingerprint(a) === one &&
    JSON.stringify(await texts(a)) === JSON.stringify(tests));
  await close(a);
  a = await open("hp", false, null, "unlock", "synthetic-wrong-passphrase");
  regression("wrong passphrase exposes a clear error without an enrollment request", !await a.page.locator("#send, #initialize").count() &&
    (await query(tests)).devices === 2);
  await close(a);
  a = await open("hp", false);
  regression("correct passphrase after failure retains identity and history", await fingerprint(a) === one &&
    JSON.stringify(await texts(a)) === JSON.stringify(tests));
  // Compiling the legacy route in next dev can reload already open pages.
  // End the partner session before that transition and restore it explicitly.
  await close(b);
  const legacy = await a.context.newPage();
  let legacyWrites = 0;
  legacy.on("request", request => {
    if (request.url().includes("/messages/") && request.method() !== "GET") legacyWrites++;
  });
  await legacy.goto(origin + "/", { waitUntil: "domcontentloaded", timeout: 90000 });
  await legacy.locator('[data-conversation-id="' + config.cid + '"]').click({ timeout: 30000 });
  await legacy.locator("[data-legacy-readonly]").waitFor();
  regression("legacy history read-only after switch", !await legacy.locator("textarea").count() && !legacyWrites);
  await legacy.close();
  b = await open("second", false);
  regression("partner restored before generation change", await fingerprint(b) === two &&
    await b.page.locator("#resume").isEnabled() && (await texts(b)).length === 3);
  // Ordinary synthetic storage corruption. Never repair, delete or re-enroll.
  await a.page.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open("devchat-mls-v1-1");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    await new Promise((resolve, reject) => {
      const tx = db.transaction("history", "readwrite", { durability: "strict" });
      const store = tx.objectStore("history");
      const request = store.openCursor();
      request.onsuccess = () => {
        const cursor = request.result;
        if (!cursor) { tx.abort(); return; }
        const row = cursor.value;
        new Uint8Array(row.data)[0] ^= 1;
        cursor.update(row);
      };
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error);
    });
    db.close();
  });
  await close(a);
  a = await open("hp", false, null, "storage");
  regression("unreadable encrypted archive stops after restart", !await a.page.locator("#send, #verified").count());
  await close(a);
  a = await open("hp", false, null, "storage");
  regression("storage failure persists without replacement identity or server writes", !await a.page.locator("#send").count() &&
    (await query(tests)).devices === 2 && (await query(tests)).messages === 3);
  await query("quarantine");
  await act(b, "resume");
  check("external generation mismatch stops recovery", await alert(b) === "restore" && !await b.page.locator("#send").count() && await b.page.locator("#resume").isDisabled());
  check("no unhandled browser exceptions", report.pageErrors === 0);
  report.database = stored;
  report.pass = true;
} finally {
  const cleanup = await Promise.allSettled([...contexts].map(ctx => ctx.close()));
  cleanup.push(...await Promise.allSettled([finish(server, "stop"), finish(fixture, '"stop"')]));
  report.cleanupFailures = cleanup.filter(entry => entry.status === "rejected").length;
  if (report.cleanupFailures || report.plaintext) {
    report.pass = false;
    process.exitCode = 1;
  }
  if (config) await writeFile(join(config.state, "result.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report));
}
