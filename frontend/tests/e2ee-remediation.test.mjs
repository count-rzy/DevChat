// Node 24. Surface private entry points only in this test process. No SDK patches.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { digest, json, uid } from "../app/lib/e2ee/protocol.mjs";

const hooks = registerHooks({
  resolve(specifier, context, next) {
    return next(["./api", "./auth"].includes(specifier) ? specifier + ".js" : specifier, context);
  },
  load(url, context, next) {
    const loaded = next(url, context);
    if (url.endsWith("/lib/e2ee/adapter.mjs")) loaded.source += "\nexport { connect };";
    return loaded;
  },
});
const { connect } = await import("../app/lib/e2ee/adapter.mjs");
const chat = await import("../app/lib/chat.js");
hooks.deregister();

// A transactional double models rollback of both the MLS epoch and application data.
// Only the Chrome gate exercises real cryptography.
function fixture() {
  const device = { account: 1, generation: 1, identity: uid() };
  const partner = { account: 2, generation: 1, identity: uid() };
  const group = uid();
  const state = {
    version: 1, device, partner, authority: 1, conversation: 7, peer: 2, group,
    epoch: 1, pins: ["local", "known"], cursor: 1, historySize: 0,
  };
  const sim = { state, encrypted: 0, events: [], writes: 0, generated: 0 };
  class Id {
    constructor(value) { this.value = String(value); }
    equals(other) { return this.value === other.value; }
    toString() { return this.value; }
  }
  const cc = {
    findCredentials: async () => sim.credentials ?? [{}],
    conversationEpoch: async () => BigInt(state.epoch),
    conversationExists: async () => true,
    async transaction(fn) {
      let journal = json(state);
      let changed = false;
      const result = await fn({
        mlsInit() {},
        generateKeyPackage() {
          sim.generated++;
          return { ref: () => ({ isValid: () => true, credentialType: () => 1, cipherSuite: () => 1 }),
            serialize: () => new Uint8Array([2]) };
        },
        getData: () => sim.journal === undefined ? journal : sim.journal,
        setData: data => { journal = data; },
        getClientIds: () => [new Id(device.identity), new Id(partner.identity)],
        getDeviceIdentities: (_, ids) => ids.map((clientId, i) => ({
          clientId, thumbprint: i ? (sim.peerThumbprint ?? (changed ? "new" : "known")) : "local",
          credentialType: i ? (sim.peerCredentialType ?? 1) : 1, status: i ? (sim.peerStatus ?? 1) : 1,
        })),
        encryptMessage() { sim.encrypted++; return new Uint8Array([1]); },
        decryptMessage() { changed = true; return { tag: "Commit" }; },
        conversationEpoch: () => changed ? 2n : 1n,
      });
      Object.assign(state, JSON.parse(new TextDecoder().decode(journal)));
      return result;
    },
  };
  const sdk = {
    ClientId: Id, Uuid: Id, DeviceId: Id, ConversationId: Id, DatabaseKey: Id,
    Database: { open() { if (sim.databaseError) throw sim.databaseError; } }, CoreCrypto: { new: () => cc },
    CipherSuite: { Mls128Dhkemx25519Aes128gcmSha256Ed25519: 1 },
    CredentialType: { Basic: 1 }, DeviceStatus: { Valid: 1 },
  };
  const api = {
    async device(_, action, data) {
      if (action === "pool") return { available: sim.available ?? 1 };
      if (action === "publish") {
        if (data.expires < Date.now() / 1000 && !sim.oldAccepted) {
          throw Object.assign(Error("invalid_request"), { status: 400 });
        }
        return { op: data.op, key: 12, expires: data.expires };
      }
      throw Error("unexpected_device_action");
    },
    async chat(_, action) {
      if (sim.networkError) throw new TypeError("Failed to fetch");
      if (action === "directory") return { group, initiator: device, peer: partner, current: 1 };
      if (action === "events") return {
        events: sim.events, head: 1 + sim.events.length, current: 1 + sim.events.length, through: 1,
      };
      sim.writes++;
      throw Error("unexpected_delivery");
    },
  };
  const vault = { device, auth: { authority: 1 }, history: { page: () => [] },
    dbKey: new Uint8Array(32).fill(7), ready() {} };
  sim.dbKey = vault.dbKey;
  sim.history = vault.history;
  sim.open = () => connect(sdk, api, vault, 7, 2);
  sim.event = async () => {
    const payload = { commit: "AQ==" };
    sim.events.push({ id: 2, op: uid(), sender: 2, identity: partner.identity,
      kind: "commit", base: 1, epoch: 2, state: "published", payload, digest: await digest(payload) });
  };
  return sim;
}

test("unavailable SDK database reports storage and clears the temporary key", async () => {
  const sim = fixture();
  sim.databaseError = new Error("synthetic OPFS failure");
  await assert.rejects(sim.open(), /storage/);
  assert.ok(sim.dbKey.every(byte => byte === 0));
  assert.equal(sim.generated, 0);
  assert.equal(sim.writes, 0);
  const state = structuredClone(sim.state);
  sim.databaseError = null;
  // A real reopen receives a fresh key from the still-preserved vault.
  assert.equal((await (await sim.open()).view()).verified, false);
  assert.deepEqual(sim.state, state);
});

for (const invalid of ["{", "null", "[]", '"invalid"']) {
  test("unreadable SDK checkpoint fails closed without re-enrollment: " + invalid, async () => {
    const sim = fixture();
    const state = structuredClone(sim.state);
    sim.journal = new TextEncoder().encode(invalid);
    for (let n = 0; n < 2; n++) await assert.rejects(sim.open(), /storage/);
    assert.deepEqual(sim.state, state);
    assert.equal(sim.generated, 0);
    assert.equal(sim.writes, 0);
  });
}

test("missing credential with an existing checkpoint never creates a replacement", async () => {
  const sim = fixture();
  const state = structuredClone(sim.state);
  sim.credentials = [];
  for (let n = 0; n < 2; n++) await assert.rejects(sim.open(), /device_loss/);
  assert.deepEqual(sim.state, state);
  assert.equal(sim.generated, 0);
  assert.equal(sim.writes, 0);
});

test("transient synchronization failure requires reconciliation and preserves identity and pins", async () => {
  const sim = fixture();
  const client = await sim.open();
  await client.resume();
  const state = structuredClone(sim.state);
  sim.networkError = true;
  await assert.rejects(client.resume(), /Failed to fetch/);
  assert.equal((await client.view()).verified, false);
  await assert.rejects(client.send("synthetic"), /reconcile/);
  assert.deepEqual(sim.state, state);
  sim.networkError = false;
  const view = await client.resume();
  assert.equal(view.verified, true);
  assert.deepEqual(sim.state, state);
  assert.equal(sim.encrypted, 0);
  assert.equal(sim.writes, 0);
});

for (const [field, value, reason] of [["peerThumbprint", "replacement", "pin_changed"],
  ["peerStatus", 2, "membership"], ["peerCredentialType", 2, "membership"]]) {
  test("SDK-reported identity state requires an approved recovery flow: " + field, async () => {
    const sim = fixture();
    const client = await sim.open();
    await client.resume();
    sim[field] = value;
    await assert.rejects(client.resume(), new RegExp(reason));
    assert.deepEqual(sim.state.pins, ["local", "known"]);
    const reopened = await sim.open();
    assert.equal((await reopened.view()).blockReason, reason);
    await assert.rejects(reopened.verify("replacement"), new RegExp(reason));
    await assert.rejects(reopened.send("synthetic"), new RegExp(reason));
    assert.equal(sim.encrypted, 0);
    assert.equal(sim.writes, 0);
  });
}

for (const [finding, reason] of [["F01", "conflict"], ["F02", "pin_changed"]]) {
  test(finding + " failed incoming commit closes send and survives reopening", async () => {
    const sim = fixture();
    const client = await sim.open();
    await client.resume();
    await sim.event();
    if (finding === "F01") sim.events[0].digest = "0".repeat(64);
    await assert.rejects(client.resume());
    const view = await client.view();
    await assert.rejects(client.send("synthetic"));
    assert.deepEqual([view.quarantined, view.verified, sim.encrypted, sim.writes], [true, false, 0, 0]);
    assert.equal(sim.state.cursor, 1);
    assert.deepEqual(sim.state.pins, ["local", "known"]);
    const reopened = await sim.open();
    assert.equal((await reopened.view()).blockReason, reason);
    await assert.rejects(reopened.send("synthetic"));
    await assert.rejects(reopened.rotate());
    assert.equal(sim.encrypted, 0);
  });
}

test("F03 shared dispatch must refuse protected and unknown mode before sending content", async t => {
  process.env.NEXT_PUBLIC_API_URL = "/api";
  const sent = [];
  let writable = false;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (options.body) sent.push(url);
    return Response.json({ csrfToken: "test", conversation: { id: 7, legacy_writable: writable }, message: {} });
  });
  for (writable of [false, undefined]) {
    await assert.rejects(chat.sendMessage(7, "synthetic", 1));
    await assert.rejects(chat.editMessage(7, 1, "synthetic"));
    await assert.rejects(chat.toggleMessageReaction(7, 1, "👍"));
  }
  assert.deepEqual(sent, []);
  writable = true;
  await chat.sendMessage(7, "synthetic");
  assert.equal(sent.length, 1);
});

test("F04 expired unaccepted publication cannot strand an existing identity", async () => {
  const sim = fixture();
  sim.available = 0;
  const first = { op: uid(), expires: 1, package: "AQ==" };
  sim.state.publication = first;
  const device = structuredClone(sim.state.device);
  await sim.open();
  assert.equal(sim.generated, 1);
  assert.equal(sim.state.publication, null);
  assert.deepEqual(sim.state.device, device);
  assert.deepEqual(sim.state.pins, ["local", "known"]);
  sim.state.publication = first;
  sim.oldAccepted = true;
  sim.available = 1;
  await sim.open();
  assert.equal(sim.generated, 1);
});

test("F04 expired claim stops before a new MLS intent, retaining the original claim", async () => {
  const sim = fixture();
  const creation = { op: uid(), key: { owner: 2, expires: 1, package: "AQ==" } };
  Object.assign(sim.state, { epoch: 0, cursor: 0, pins: null, creation });
  const client = await sim.open();
  await assert.rejects(client.resume(), /claim_expired/);
  assert.ok(!sim.state.intent);
  assert.deepEqual(sim.state.creation, creation);
  assert.equal((await (await sim.open()).view()).blockReason, "claim_expired");
  assert.equal(sim.writes, 0);
});

for (const conflict of [false, true]) {
  test("F05 interrupted transfer with existing semantic UUID, conflict=" + conflict, async () => {
    const sim = fixture();
    const row = { group: sim.state.group, id: 2, semantic: uid(), sender: 2, content: "synthetic" };
    Object.assign(sim.state, { transfer: row, historySize: 1, cursor: 3 });
    sim.history.lookup = async () => ({ ...row, content: conflict ? "different" : row.content, id: 1 });
    sim.history.transfer = async () => { throw Error("unique_index_collision"); };
    const client = await sim.open();
    if (conflict) {
      await assert.rejects(client.view(), /history_conflict/);
      assert.deepEqual(sim.state.transfer, row);
      const after = await (await sim.open()).view();
      assert.equal(after.blockReason, "history_conflict");
      assert.equal(after.verified, false);
    } else {
      await client.view();
      assert.equal(sim.state.transfer, null);
    }
    assert.equal(sim.state.historySize, 1);
    assert.equal(sim.state.cursor, 3);
  });
}
