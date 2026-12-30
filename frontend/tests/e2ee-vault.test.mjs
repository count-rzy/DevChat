import assert from "node:assert/strict";
import test from "node:test";
import { unlock } from "../app/lib/e2ee/vault.mjs";

test("denied IndexedDB access reports storage before any enrollment request", async () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "indexedDB");
  Object.defineProperty(globalThis, "indexedDB", { configurable: true, value: {
    open() { throw new DOMException("Synthetic denied storage", "SecurityError"); },
  } });
  let requests = 0;
  try {
    for (let n = 0; n < 2; n++) {
      await assert.rejects(unlock({ account: 1, passphrase: "synthetic-passphrase", register: true }, {
        context() { requests++; }, device() { requests++; },
      }), /storage/);
    }
    assert.equal(requests, 0);
  } finally {
    if (original) Object.defineProperty(globalThis, "indexedDB", original);
    else delete globalThis.indexedDB;
  }
});
