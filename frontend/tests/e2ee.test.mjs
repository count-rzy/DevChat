import assert from "node:assert/strict";
import test from "node:test";
import { assertAuthority, canReseal, descriptor, digest, receipt, uid, delivery } from "../app/lib/e2ee/protocol.mjs";
import { createHash } from "node:crypto";

test("missing, stale or advanced authority never unlocks an old checkpoint", () => {
  assertAuthority(2, 2);
  for (const n of [0, 1, 3, null, undefined, "2", 2.5]) assert.throws(() => assertAuthority(2, n));
});
test("receipt binds exact operation, digest, epoch, kind and publication state", () => {
  const expected = { op: uid(), digest: "a".repeat(64), base: 7, kind: "commit" };
  const result = { ...expected, id: 8, epoch: 8, state: "published" };
  assert.equal(receipt(result, expected, "published"), result);
  for (const field of Object.keys(result)) {
    assert.throws(() => receipt({ ...result, [field]: null }, expected, "published"));
  }
  assert.throws(() => receipt(result, expected, "prepared"));
});
test("canonical payload hashes agree with the v1 sorted JSON envelope", async () => {
  const payload = { info: "Aw==", welcome: "Uw==", encryptedMessage: null, commit: "AQ==" };
  const canonical = '{"commit":"AQ==","encryptedMessage":null,"info":"Aw==","welcome":"Uw=="}';
  assert.equal(await digest(payload), createHash("sha256").update(canonical).digest("hex"));
});
test("reseal requires proven absence, same incarnation and strict epoch advancement", () => {
  const op = uid();
  const local = { group: uid(), authority: 1 };
  const valid = { ...local, state: "absent", op, current: 5 };
  const attempt = { op, base: 4 };
  assert.ok(canReseal(valid, attempt, local));
  for (const change of [{ op: uid() }, { current: 4 }, { current: 3 }, { group: uid() },
    { current: null }, { authority: 2 }, { state: "published" }, { state: undefined }]) {
    assert.equal(canReseal({ ...valid, ...change }, attempt, local), false);
  }
});
test("device descriptors require account, positive generation and canonical UUIDv4", () => {
  const d = { identity: uid(), account: 1, generation: 1 };
  assert.deepEqual(descriptor(d), d);
  for (const change of [{ account: 0 }, { identity: "hp" }, { generation: false }]) {
    assert.throws(() => descriptor({ ...d, ...change }));
  }
});
test("transport is same-origin, fails closed on group mismatch and never retries on legacy", async t => {
  const group = uid();
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push(url);
    assert.equal(options.mode, "same-origin");
    assert.equal(options.redirect, "error");
    assert.equal(options.headers["X-CSRFToken"], "csrf");
    assert.equal(options.headers["X-DevChat-Device"], "token");
    return Response.json({ group: uid(), authority: 1, current: 1 });
  });
  await assert.rejects(delivery("csrf", 42).chat({ authority: 1, token: "token" }, "events", { group, after: 0 }));
  assert.deepEqual(calls, ["/api/e2ee/v1/conversations/42/events/"]);
});
