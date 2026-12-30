import { assertAuthority, b64, bytes, canReseal, check, count, decode, delivery,
  descriptor, digest, isId, json, receipt, same, uid, utf8 } from "./protocol.mjs";
import { notifyProtected, withModeLock } from "../legacy-mode.mjs";
import { unlock } from "./vault.mjs";

const JOURNAL_BYTES = 131072;
const MESSAGE_BYTES = 8192;

export function capable() {
  return globalThis.isSecureContext && typeof WebAssembly.Suspending === "function" &&
    typeof WebAssembly.promising === "function" && !!navigator.storage?.getDirectory &&
    !!navigator.locks && !!globalThis.indexedDB && !!globalThis.Worker && !!crypto.subtle;
}

// Keep the exclusive lock for the document lifetime. The SDK's close() is a no-op.
export function openConversation(options) {
  check(capable(), "unsupported");
  check(count(options.account) && options.account > 0 && count(options.peer) &&
    options.peer > 0 && options.account !== options.peer);
  return new Promise((resolve, reject) => {
    navigator.locks.request("devchat-mls-v1-" + options.account, { ifAvailable: true }, async lock => {
      check(lock, "tab");
      const api = delivery(options.csrf, options.conversation);
      const vault = await unlock(options, api);
      const { conversation, peer } = options;
      options = null; // The document lock must not retain the password or passphrase.
      const sdk = await import(/* webpackIgnore: true */ /* turbopackIgnore: true */ "/wire-11.0.4/corecrypto.js");
      await sdk.initWasmModule("/wire-11.0.4/corecrypto.wasm");
      const client = await connect(sdk, api, vault, conversation, peer);
      resolve(client);
      await new Promise(() => {});
    }).catch(reject);
  });
}

async function connect(sdk, api, vault, conversation, peer) {
  const { device, auth, history } = vault;
  const { account } = device;
  const suite = sdk.CipherSuite.Mls128Dhkemx25519Aes128gcmSha256Ed25519;
  const clientId = d => new sdk.ClientId(new sdk.Uuid(d.identity),
    new sdk.DeviceId(BigInt(d.generation)), "devchat.invalid");
  const me = clientId(device);
  let db;
  try {
    db = await sdk.Database.open("devchat-v1-" + device.identity, new sdk.DatabaseKey(vault.dbKey));
  } catch (error) {
    throw new Error("storage", { cause: error });
  } finally {
    vault.dbKey.fill(0);
  }
  const cc = sdk.CoreCrypto.new(db);
  let active;
  // No writer is trusted on restart until directory + the ordered log agree.
  let reconciled = false;
  let observedHead = 0;
  let block = null;
  function requireWriter(s) {
    check(!block && !s.block && reconciled && s.pins, block?.reason || "reconcile");
  }
  const groupId = s => new sdk.ConversationId(utf8.encode(s.group));
  const post = (s, action, fields) => api.chat(auth, action, { group: s.group, ...fields });
  function terminal(error) {
    return ["history_conflict", "storage", "claim_expired", "claim_invalid", "pin_changed", "restore", "device_loss", "membership", "device_required", "group_unavailable",
      "device_changed", "authority_changed", "not_found", "peer_unavailable"].includes(error.message);
  }

  async function read(ctx) {
    const data = await ctx.getData();
    if (!data) return null;
    let state;
    try {
      state = JSON.parse(decode.decode(data));
      check(state && typeof state === "object" && !Array.isArray(state), "storage");
    } catch (error) {
      throw new Error("storage", { cause: error });
    }
    check(state.version === 1 && same(state.device, device) && state.conversation === conversation &&
      state.peer === peer, "device_loss");
    assertAuthority(state.authority, auth.authority);
    return state;
  }
  async function write(ctx, s) {
    const data = json(s);
    check(data.length <= JOURNAL_BYTES, "quota");
    await ctx.setData(data);
  }
  const load = () => cc.transaction(read);
  const change = fn => cc.transaction(async ctx => {
    const s = await read(ctx);
    check(s, "device_loss");
    await fn(s, ctx);
    await write(ctx, s);
  });

  async function fingerprints(ctx, s, verified = true) {
    const group = groupId(s);
    const ids = [me, clientId(s.partner)];
    const members = await ctx.getClientIds(group);
    check(members.length === 2 && ids.every(id => members.some(m => m.equals(id))), "membership");
    const identities = await ctx.getDeviceIdentities(group, ids);
    check(identities.length === 2, "membership");
    const pins = ids.map(id => {
      const identity = identities.find(row => row.clientId?.equals(id));
      check(identity?.thumbprint && identity.credentialType === sdk.CredentialType.Basic &&
        identity.status === sdk.DeviceStatus.Valid, "membership");
      return identity.thumbprint;
    });
    check(pins[0] !== pins[1] && (!s.pins || same(pins, s.pins)), "pin_changed");
    if (verified) check(s.pins, "verify");
    return pins;
  }

  const transport = {
    async prepareForTransport() { throw new Error("unsupported"); },
    async sendCommitBundle(bundle) {
      try {
        const { s, ctx } = active;
        check(s.intent && !s.reservation && !bundle.encryptedMessage);
        const payload = { commit: b64(bundle.commit), info: b64(bundle.groupInfo.payload),
          welcome: bundle.welcome ? b64(bundle.welcome.serialize()) : null, encryptedMessage: null };
        const expected = { ...s.intent, kind: "commit", digest: await digest(payload) };
        const result = await post(s, "prepare", { ...s.intent, payload });
        s.reservation = receipt(result, expected, "prepared");
        await write(ctx, s);
      } catch {
        throw sdk.MlsTransportError.MessageRejected.new({ reason: "prepare_outcome_unknown" });
      }
    },
  };
  await cc.transaction(ctx => ctx.mlsInit(me, transport));
  const refs = await cc.findCredentials({
    clientId: me, credentialType: sdk.CredentialType.Basic, cipherSuite: suite,
  });
  let credential = refs[0];
  const prior = await load();
  block = prior?.block ?? null;
  check(refs.length <= 1 && (!!credential === !!prior) && (prior || vault.initializing), "device_loss");

  async function makePackage(s, ctx) {
    const kp = await ctx.generateKeyPackage(credential);
    const ref = kp.ref();
    check(ref.isValid() && ref.cipherSuite() === suite && ref.credentialType() === sdk.CredentialType.Basic);
    s.publication = { op: uid(), package: b64(kp.serialize()), expires: Math.floor(Date.now() / 1000) + 86400 };
  }
  if (!prior) {
    await cc.transaction(async ctx => {
      credential = await ctx.addCredential(sdk.Credential.basic(suite, me));
      const s = { version: 1, authority: auth.authority, device, conversation, peer,
        cursor: 0, historySize: 0, epoch: 0, group: null, pins: null, outbox: null };
      await makePackage(s, ctx);
      await write(ctx, s);
    });
  }
  await vault.ready();

  async function refill() {
    let { publication } = await load();
    if (!publication && (await api.device(auth, "pool")).available === 0) {
      await change(makePackage);
      ({ publication } = await load());
    }
    if (!publication) return;
    const publish = async entry => {
      const r = await api.device(auth, "publish", entry);
      check(r.op === entry.op && r.expires === entry.expires && count(r.key) && r.key > 0);
      await change(s => { s.publication = null; });
    };
    try {
      await publish(publication);
    } catch (error) {
      // v1 returns the original receipt even after expiry. A generic 400 is
      // not proof of absence. Keep the old binding and never reuse its bytes.
      if (error.status !== 400 || error.message !== "invalid_request" ||
          !count(publication.expires) || publication.expires > Date.now() / 1000) throw error;
      const { available } = await api.device(auth, "pool");
      check(count(available));
      await change(async (s, ctx) => {
        check(s.publication.op === publication.op);
        s.expiredPublication = s.publication;
        s.publication = null;
        if (!available) await makePackage(s, ctx);
      });
      if (!available) await publish((await load()).publication);
    }
  }

  function directory(r, s) {
    const first = descriptor(r.initiator);
    const second = descriptor(r.peer);
    check(first.account < second.account);
    const creator = account === first.account;
    const partner = creator ? second : first;
    check(same(creator ? first : second, device) && partner.account === peer, "membership");
    if (s.group) {
      check(r.group === s.group && same(partner, s.partner) && r.current >= s.epoch, "restore");
    }
    return { creator, partner };
  }
  async function inspect() {
    const s = await load();
    check(s.group, "initialize");
    return directory(await api.chat(auth, "directory"), s);
  }

  async function recover() {
    const s = await load();
    if (!s.intent) {
      check(!s.reservation);
      return;
    }
    const { op, base } = s.intent;
    const remote = await post(s, "reservation", { op });
    const local = Number(await cc.conversationEpoch(groupId(s)));
    check(remote.op === op && base === s.epoch);
    let published;
    if (s.reservation) {
      check(local === base + 1 && ["prepared", "published"].includes(remote.state));
      const expected = { op, base, kind: "commit", digest: s.reservation.digest };
      receipt(remote, expected, remote.state);
      const result = await post(s, "activate", { op, digest: expected.digest });
      published = receipt(result, expected, "published");
      check(remote.state !== "published" || remote.id === published.id);
    } else {
      check(local === base && ["absent", "prepared", "aborted"].includes(remote.state));
      const expected = { op, base, kind: "commit", digest: remote.digest ?? null };
      if (remote.state !== "absent") receipt(remote, expected, remote.state);
      if (remote.state !== "aborted") {
        receipt(await post(s, "abort", { op, base, digest: expected.digest }), expected, "aborted");
      }
    }
    await change(state => {
      if (published) {
        state.ownCommit = published;
        state.epoch = published.epoch;
        state.creation = null;
      }
      state.intent = null;
      state.reservation = null;
    });
  }

  async function commit(create, packageToAdd) {
    await change(s => {
      check(!s.outbox && !s.intent && !s.reservation && !s.ownCommit && !s.transfer);
      check(create ? s.creation?.key : s.epoch && s.pins);
      s.intent = { op: uid(), base: s.epoch };
    });
    try {
      await change(async (s, ctx) => {
        active = { s, ctx };
        const group = groupId(s);
        if (create) {
          check(s.creation.key.owner === peer && packageToAdd);
          // Incoming bytes are untrusted. Use the SDK's add flow, then check both
          // authenticated identities in this same transaction before activation.
          await ctx.addClientsToConversation(group, [packageToAdd]);
        } else {
          await fingerprints(ctx, s);
          await ctx.updateKeyingMaterial(group);
        }
        check(s.reservation && Number(await ctx.conversationEpoch(group)) === s.epoch + 1);
        await fingerprints(ctx, s, !create);
      });
    } finally {
      active = null;
    }
    await recover();
  }

  async function createGroup() {
    const r = await api.chat(auth, "directory");
    const s = await load();
    const { creator, partner } = directory(r, s);
    if (!s.group) {
      const bound = await withModeLock(conversation, async () => {
        const result = await api.chat(auth, "initialize", {
          initiator: r.initiator.identity, peer: r.peer.identity,
        });
        notifyProtected(conversation);
        return result;
      });
      check(bound.group && (!r.group || r.group === bound.group));
      check(same(partner, directory(bound, s).partner));
      await change(async (state, ctx) => {
        state.group = bound.group;
        state.partner = partner;
        check(!await ctx.conversationExists(groupId(state)), "device_loss");
        if (creator) {
          check(bound.current === 0, "device_loss");
          await ctx.createConversation(groupId(state), credential);
          state.creation = { op: uid() };
        }
      });
    }
    await resume();
  }

  async function finishCreation() {
    const s = await load();
    if (!s.creation) return;
    check(!s.epoch && await cc.conversationExists(groupId(s)), "device_loss");
    if (!s.creation.key) {
      const key = await post(s, "claim", { op: s.creation.op });
      check(key.op === s.creation.op && key.owner === peer && key.current === 0 && key.package);
      await change(state => { state.creation.key = key; });
    }
    const { key } = (await load()).creation;
    check(key.owner === peer && count(key.expires), "claim_invalid");
    check(key.expires > Date.now() / 1000, "claim_expired");
    let packageToAdd;
    try {
      packageToAdd = new sdk.KeyPackage(bytes(key.package));
    } catch (error) {
      throw new Error("claim_invalid", { cause: error });
    }
    await commit(true, packageToAdd);
  }

  // The SDK journal is authoritative until a strict IndexedDB transaction completes.
  async function alreadyRecorded(row, size) {
    const prior = await history.lookup(row.semantic);
    if (!prior) return false;
    check(prior.group === row.group && prior.sender === row.sender &&
      prior.semantic === row.semantic && prior.content === row.content &&
      count(prior.id) && prior.id > 0 && prior.id <= size + 1, "history_conflict");
    // The last IDB write may already be durable, with cleanup still pending.
    return prior.id <= size;
  }

  async function drain() {
    const { transfer, historySize } = await load();
    if (!transfer) return;
    const duplicate = await alreadyRecorded(transfer, historySize);
    if (!duplicate) await history.transfer(transfer);
    await change(s => {
      check(same(s.transfer, transfer) && s.transfer.id === s.historySize + 1);
      if (!duplicate) s.historySize++;
      s.transfer = null;
    });
  }

  function record(s, item, sender) {
    check(item.v === 1 && item.kind === "text" && item.group === s.group &&
      item.conversation === conversation && item.authority === s.authority &&
      same(item.sender, sender) && isId(item.id) &&
      typeof item.content === "string" && utf8.encode(item.content).length <= MESSAGE_BYTES);
    check(!s.transfer);
    s.transfer = { id: s.historySize + 1, group: s.group, semantic: item.id,
      sender: sender.account, content: item.content };
  }

  async function consume(event) {
    await change(async (s, ctx) => {
      check(event.id === s.cursor + 1 && isId(event.op) && count(event.base));
      const own = event.sender === account;
      const sender = own ? device : s.partner;
      check(event.sender === sender.account && event.identity === sender.identity);
      check(["message", "commit"].includes(event.kind));
      receipt(event, { ...event, digest: await digest(event.payload) }, "published");
      const group = groupId(s);
      if (event.kind === "commit") {
        if (own) {
          check(s.ownCommit?.id === event.id);
          receipt(event, s.ownCommit, "published");
          s.ownCommit = null;
        } else {
          check(event.base === s.epoch && !s.ownCommit);
          if (s.epoch === 0) {
            check(event.id === 1 && event.payload.welcome && !await ctx.conversationExists(group));
            await ctx.processWelcomeMessage(new sdk.Welcome(bytes(event.payload.welcome)));
          } else {
            const result = await ctx.decryptMessage(group, bytes(event.payload.commit));
            check(result.tag === "Commit");
          }
          s.epoch = event.epoch;
        }
        check(Number(await ctx.conversationEpoch(group)) === s.epoch);
        await fingerprints(ctx, s, false);
      } else {
        check(event.base === (s.ownCommit ? s.ownCommit.base : s.epoch));
        await fingerprints(ctx, s);
        if (own) {
          check(s.outbox?.op === event.op && s.outbox.base === event.base &&
            s.outbox.payload.ciphertext === event.payload.ciphertext);
          if (s.outbox.accepted) check(s.outbox.accepted === event.id);
          record(s, s.outbox.item, sender);
          s.outbox = null;
        } else {
          const result = await ctx.decryptMessage(group, bytes(event.payload.ciphertext));
          check(result.tag === "ApplicationMessage" &&
            result.inner.senderClientId.equals(clientId(sender)) &&
            result.inner.identity.thumbprint === s.pins[1], "pin_changed");
          record(s, JSON.parse(decode.decode(result.inner.plaintext)), sender);
        }
      }
      // Detect semantic conflicts before advancing either the MLS ratchet or
      // the cursor. drain() also handles old, already committed transfer slots.
      if (s.transfer && await alreadyRecorded(s.transfer, s.historySize)) s.transfer = null;
      s.cursor = event.id;
    });
    await drain();
  }

  async function sync() {
    reconciled = false;
    await drain();
    for (;;) {
      const s = await load();
      check(!s.intent && !s.creation && !s.reservation);
      const page = await post(s, "events", { after: s.cursor });
      check(count(page.head) && page.head >= s.cursor && count(page.through) &&
        page.through <= s.cursor && page.current >= s.epoch && Array.isArray(page.events) &&
        page.events.length === Math.min(16, page.head - s.cursor), "restore");
      observedHead = Math.max(observedHead, page.head);
      check(page.head >= observedHead, "restore");
      for (const event of page.events) {
        // A peer may already have sent before our first out-of-band verification.
        if (event.kind === "message" && !(await load()).pins) return;
        try {
          await consume(event);
        } catch (error) {
          // A rejected event must never restore write access via view() of old pins.
          if (terminal(error)) throw error;
          throw new Error("conflict", { cause: error });
        }
      }
      const end = await load();
      if (end.cursor === page.head) {
        check(end.epoch === page.current && !end.ownCommit && !end.outbox?.accepted, "restore");
        if (end.epoch) {
          check(Number(await cc.conversationEpoch(groupId(end))) === end.epoch, "restore");
          await cc.transaction(ctx => fingerprints(ctx, end, false));
        }
        if (end.cursor > page.through) {
          const ack = await post(end, "ack", { through: end.cursor });
          check(ack.through === end.cursor);
        }
        reconciled = true;
        return;
      }
    }
  }

  async function sealMessage(s, ctx, item) {
    requireWriter(s);
    check(!s.intent && !s.reservation && !s.creation && !s.transfer && !s.ownCommit && s.epoch > 0);
    check(json(item).length <= 16384 && json(s).length < JOURNAL_BYTES - 50000, "quota");
    await fingerprints(ctx, s);
    const group = groupId(s);
    check(Number(await ctx.conversationEpoch(group)) === s.epoch);
    const ciphertext = b64(await ctx.encryptMessage(group, json(item)));
    s.outbox = { item, op: uid(), base: s.epoch, payload: { ciphertext } };
  }

  async function flush() {
    let s = await load();
    if (!s.outbox) return;
    requireWriter(s);
    if (s.outbox.draft) {
      await change((state, ctx) => sealMessage(state, ctx, state.outbox.item));
      s = await load();
    }
    check(!s.intent && !s.creation && s.pins && !s.outbox.accepted);
    const { op, base, payload } = s.outbox;
    let result;
    try {
      result = await post(s, "message", { op, base, payload });
    } catch (error) {
      if (error.message !== "epoch_conflict") throw error;
      result = await post(s, "message-status", { op });
      if (canReseal(result, s.outbox, s)) {
        await sync();
        await change(async (state, ctx) => {
          check(state.outbox?.op === op && state.epoch > base);
          await sealMessage(state, ctx, state.outbox.item);
        });
        return; // Explicit retry only, never an unbounded reseal loop.
      }
    }
    receipt(result, { op, base, kind: "message", digest: await digest(payload) }, "published");
    await change(state => {
      check(state.outbox.op === op && result.id > state.cursor);
      state.outbox.accepted = result.id;
    });
    await sync();
  }

  async function resume() {
    reconciled = false;
    await inspect();
    await recover();
    await finishCreation();
    await sync();
    await flush();
    await refill();
  }

  async function view(before) {
    if (!block) await drain();
    const s = await load();
    const quarantined = !!block;
    const ready = !quarantined && s.epoch > 0 && !s.creation && !s.intent && !s.reservation;
    const pins = ready ? await cc.transaction(ctx => fingerprints(ctx, s, false)) : null;
    return {
      group: s.group, account, peer, quarantined, epoch: s.epoch, cursor: s.cursor,
      blockReason: block?.reason, canRecheck: block?.reason === "conflict" && !s.intent && !s.creation,
      fingerprint: pins?.[0], verified: !!(ready && reconciled && s.pins),
      pending: !!s.outbox, recovery: !!(s.intent || s.creation),
      messages: quarantined ? [] : await history.page(s.group, s.historySize, before),
    };
  }

  // Recheck is explicit and read-only with respect to sending. An outstanding
  // sealed attempt must be accounted for in the log, never retried from here.
  async function recheck() {
    check(block?.reason === "conflict", "restore");
    const saved = await load();
    check(!saved.intent && !saved.reservation && !saved.creation);
    observedHead = Math.max(observedHead, block.head);
    await inspect();
    await sync();
    await change(s => {
      check(reconciled && s.cursor >= observedHead && (!s.outbox || s.outbox.draft));
      s.block = null;
    });
    block = null;
  }

  const operations = {
    recheck,
    async initialize() { await createGroup(); },
    async verify(expected) {
      await inspect();
      await change(async (s, ctx) => {
        check(s.epoch > 0 && !s.intent && !s.creation);
        const pins = await fingerprints(ctx, s, false);
        check(expected.trim() === pins[1], "identity");
        s.pins = pins;
      });
      await sync();
    },
    async send(content) {
      check(typeof content === "string" && content.trim() && utf8.encode(content).length <= MESSAGE_BYTES, "size");
      await change(async (s, ctx) => {
        requireWriter(s);
        check(!s.outbox, "pending");
        await fingerprints(ctx, s);
        // An offline draft lives only in the encrypted SDK journal. Do not
        // advance the sender ratchet until the current stream is reconciled.
        s.outbox = { draft: true, item: { v: 1, kind: "text", group: s.group,
          authority: s.authority, conversation, sender: device, id: uid(), content } };
      });
      await inspect();
      await sync();
      await flush();
    },
    async rotate() {
      requireWriter(await load());
      await resume();
      requireWriter(await load());
      await commit(false);
      await sync();
    },
    resume,
  };
  if (!block) await refill();

  async function protect(error) {
    const reason = error.message;
    if (reason !== "conflict" && !terminal(error)) throw error;
    const current = await load();
    if (!current.group) throw error;
    reconciled = false;
    block = { reason, head: Math.max(current.cursor, observedHead) };
    // Persist separately after CoreCrypto rolled back the rejected transaction.
    await change(state => { state.block = block; });
    throw error;
  }

  let queue = Promise.resolve();
  function serialize(action) {
    return (...args) => {
      const next = queue.then(() => action(...args));
      queue = next.catch(() => {});
      return next;
    };
  }
  return Object.freeze({
    view: serialize(before => view(before).catch(protect)),
    ...Object.fromEntries(Object.entries(operations).map(([name, action]) =>
      [name, serialize(async (...args) => {
        check(!block || name === "recheck", block?.reason);
        try {
          await action(...args);
          return await view();
        } catch (error) {
          return protect(error);
        }
      })])),
  });
}
