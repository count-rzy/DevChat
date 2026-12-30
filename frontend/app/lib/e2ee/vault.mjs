import { assertAuthority, b64, bytes, check, count, decode, descriptor, hex, json, same, uid, utf8 } from "./protocol.mjs";

const random = length => crypto.getRandomValues(new Uint8Array(length));

async function openStorage(account) {
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open("devchat-mls-v1-" + account, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore("vault");
      request.result.createObjectStore("history").createIndex("semantic", "semantic", { unique: true });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  }).catch(error => { throw new Error("storage", { cause: error }); });
  return (store, mode, run) => new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode, { durability: "strict" });
    const query = run(tx.objectStore(store));
    tx.oncomplete = () => resolve(query.result);
    tx.onabort = () => reject(tx.error);
  }).catch(error => { throw new Error("storage", { cause: error }); });
}

async function seal(key, binding, value) {
  const iv = random(12);
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: json(binding) }, key, json(value));
  return { iv, data };
}

async function unseal(key, binding, record) {
  const data = await crypto.subtle.decrypt({
    name: "AES-GCM", iv: record.iv, additionalData: json(binding),
  }, key, record.data);
  return JSON.parse(decode.decode(data));
}

export async function unlock({ account, passphrase, password, register }, api) {
  check(typeof passphrase === "string" && passphrase.length >= 12, "unlock");
  const db = await openStorage(account);
  const record = await db("vault", "readonly", store => store.get(1));
  const remote = await api.context();
  assertAuthority(remote.authority, remote.authority);
  const salt = record?.salt ?? random(16);
  const input = await crypto.subtle.importKey("raw", utf8.encode(passphrase), "PBKDF2", false, ["deriveKey"]);
  const wrapping = await crypto.subtle.deriveKey({
    name: "PBKDF2", salt, iterations: 310000, hash: "SHA-256",
  }, input, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  const aad = ["devchat-mls", 1, account];
  let secret;
  const save = async () => {
    const box = await seal(wrapping, aad, secret);
    await db("vault", "readwrite", store => store.put({ salt, ...box }, 1));
  };
  if (record) {
    try {
      secret = await unseal(wrapping, aad, record);
    } catch (error) {
      // A wrong passphrase and an unreadable wrapper are indistinguishable.
      // Keep the original wrapper; neither condition authorizes enrollment.
      throw new Error("unlock", { cause: error });
    }
    assertAuthority(secret.authority, remote.authority);
  } else {
    check(register && !remote.active && remote.previous === 0, "device_loss");
    secret = { authority: remote.authority, op: uid(), token: hex(random(32)),
      database: b64(random(32)), archive: b64(random(32)), initializing: true };
    await save();
  }
  if (!secret.device) {
    check(password && register, "enroll");
    const answer = await api.device(secret, "enroll", {
      op: secret.op, previous: 0, replace: false, token: secret.token, password,
    });
    secret.device = descriptor(answer.active);
    check(secret.device.account === account && secret.device.generation === 1);
    await save();
  } else {
    check(same(secret.device, descriptor(remote.active)) && secret.device.account === account, "device_loss");
  }
  const historyKey = await crypto.subtle.importKey("raw", bytes(secret.archive),
    "AES-GCM", false, ["encrypt", "decrypt"]);
  const binding = [account, secret.authority, secret.device.identity];
  async function readRow(key, record) {
    check(record, "storage");
    let row;
    try {
      row = await unseal(historyKey, [...binding, ...key], record);
    } catch (error) {
      throw new Error("storage", { cause: error });
    }
    check(row.id === key[1] && row.group === key[0] && row.semantic === record.semantic, "storage");
    return row;
  }
  const history = {
    async lookup(semantic) {
      const key = await db("history", "readonly", store => store.index("semantic").getKey(semantic));
      if (!key) return null;
      return readRow(key, await db("history", "readonly", store => store.get(key)));
    },
    async transfer(row) {
      const key = [row.group, row.id];
      const existing = await db("history", "readonly", store => store.get(key));
      if (existing) {
        check(same(await readRow(key, existing), row), "history_conflict");
      } else {
        const encrypted = await seal(historyKey, [...binding, ...key], row);
        await db("history", "readwrite", store => store.add({ ...encrypted, semantic: row.semantic }, key));
      }
    },
    async page(group, size, before = size + 1) {
      check(count(before) && before > 0 && before <= size + 1);
      const rows = [];
      for (let n = Math.max(1, before - 30); n < before; n++) {
        const key = [group, n];
        const record = await db("history", "readonly", store => store.get(key));
        rows.push(await readRow(key, record));
      }
      return rows;
    },
  };
  return {
    auth: { token: secret.token, authority: secret.authority }, device: secret.device,
    dbKey: bytes(secret.database), history, initializing: secret.initializing,
    async ready() {
      if (secret.initializing) {
        secret.initializing = false;
        await save();
      }
    },
  };
}
