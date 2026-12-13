// Serialize same-origin cutover with preflight + dispatch. A notification is
// only a hint to disable the editor. Only Django can authorize a write.
export function withModeLock(id, action) {
  const locks = globalThis.navigator?.locks;
  return locks ? locks.request("devchat-mode-" + id, action) : action();
}

export function notifyProtected(id) {
  if (typeof BroadcastChannel !== "function") return;
  const channel = new BroadcastChannel("devchat-mode");
  channel.postMessage(id);
  channel.close();
}
