// Native Wire frames only. Neither the legacy composer nor its transport is imported.
export const utf8 = new TextEncoder();
export const decode = new TextDecoder("utf-8", { fatal: true });
export const json = value => utf8.encode(JSON.stringify(value));
export const uid = () => crypto.randomUUID();
export const bytes = value => Uint8Array.from(atob(value), c => c.charCodeAt(0));
export const b64 = data => btoa(String.fromCharCode(...data));
export const hex = data => Array.from(data, n => n.toString(16).padStart(2, "0")).join("");
export const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const isId = id => typeof id === "string" && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id);
export const count = n => Number.isSafeInteger(n) && n >= 0;

export function check(ok, code = "conflict") {
  if (!ok) throw new Error(code);
}

export function descriptor(d) {
  check(d && isId(d.identity) && count(d.account) && d.account && count(d.generation) && d.generation);
  return { account: d.account, generation: d.generation, identity: d.identity };
}

export function assertAuthority(expected, received) {
  check(count(received) && received > 0 && received === expected, "restore");
}

export async function digest(payload) {
  const canonical = JSON.stringify(payload, Object.keys(payload).sort());
  return hex(new Uint8Array(await crypto.subtle.digest("SHA-256", utf8.encode(canonical))));
}

export function receipt(r, expected, state) {
  check(r.op === expected.op && r.base === expected.base && r.kind === expected.kind &&
    r.epoch === expected.base + Number(expected.kind === "commit") && r.digest === expected.digest &&
    r.state === state && (state === "published" ? count(r.id) && r.id > 0 : r.id === null));
  return r;
}

export function canReseal(status, attempt, binding) {
  return status.state === "absent" && status.op === attempt.op &&
    status.authority === binding.authority && status.group === binding.group &&
    count(status.current) && status.current > attempt.base;
}

export function delivery(csrf, conversation) {
  check(count(conversation) && conversation > 0);
  async function post(path, data, token) {
    const response = await fetch("/api/e2ee/v1/" + path + "/", {
      method: "POST", mode: "same-origin", credentials: "same-origin",
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(20000),
      headers: { "Content-Type": "application/json", "X-CSRFToken": csrf,
        ...(token ? { "X-DevChat-Device": token } : {}) },
      body: JSON.stringify(data),
    });
    const result = await response.json();
    if (result.error === "quarantined" || result.error === "authority_changed") throw new Error("restore");
    if ("authority" in data) assertAuthority(data.authority, result.authority);
    if (response.status !== 200) {
      throw Object.assign(new Error(result.error || "blocked"), { status: response.status });
    }
    if (data.group) check(data.group === result.group);
    if (path.startsWith("conversations/") && result.group) {
      check(isId(result.group) && count(result.current));
    }
    return result;
  }
  return {
    context: () => post("device/context", {}),
    device: (auth, action, fields = {}) => post("device/" + action,
      { ...fields, authority: auth.authority }, action === "enroll" ? null : auth.token),
    chat: (auth, action, fields = {}) => post("conversations/" + conversation + "/" + action,
      { ...fields, authority: auth.authority }, auth.token),
  };
}
