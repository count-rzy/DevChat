import { getApiBaseUrl } from "./api";
import { getCsrfToken, postWithCsrf, request } from "./auth";
import { notifyProtected, withModeLock } from "./legacy-mode.mjs";

export async function getConversations() {
  const data = await request("/conversations/");
  return data.conversations;
}

export async function findUserByUsername(username) {
  const data = await request(`/accounts/users/?username=${encodeURIComponent(username)}`);
  return data.user;
}

export async function createConversation(otherUserId) {
  const data = await postWithCsrf("/conversations/", {
    other_user_id: otherUserId,
  });
  return data.conversation;
}

export async function getMessages(conversationId, before) {
  const query = before ? `?before=${encodeURIComponent(before)}` : "";
  return request(`/conversations/${conversationId}/messages/${query}`);
}

// Never serialize the body on a stale list entry, missing flag, or failed lookup.
// Fetch CSRF first so that mode verification is the last await before dispatch.
function legacyMutation(id, suffix, method, payload) {
  return withModeLock(id, async () => {
    const csrfToken = await getCsrfToken();
    const { conversation } = await request(`/conversations/${id}/`);
    if (conversation?.id !== id || conversation.legacy_writable !== true) {
      notifyProtected(id);
      throw new Error("encrypted_only");
    }
    const data = await request(`/conversations/${id}/messages/${suffix}`, {
      method, headers: { "X-CSRFToken": csrfToken }, body: JSON.stringify(payload),
    });
    return data.message;
  });
}

export function sendMessage(conversationId, content, replyToId = null) {
  return legacyMutation(conversationId, "", "POST", {
    content, ...(replyToId ? { reply_to_id: replyToId } : {}),
  });
}

export function editMessage(conversationId, messageId, content) {
  return legacyMutation(conversationId, `${messageId}/`, "PATCH", { content });
}

export async function deleteMessage(conversationId, messageId) {
  const csrfToken = await request("/accounts/csrf/").then((data) => data.csrfToken);
  const data = await request(`/conversations/${conversationId}/messages/${messageId}/`, {
    method: "DELETE",
    headers: { "X-CSRFToken": csrfToken },
  });
  return data.message;
}

export function toggleMessageReaction(conversationId, messageId, emoji) {
  return legacyMutation(conversationId, `${messageId}/reactions/`, "POST", { emoji });
}

export async function markConversationRead(conversationId, messageId) {
  const data = await postWithCsrf(`/conversations/${conversationId}/read/`, { message_id: messageId });
  return data.conversation;
}

export function getConversationWebSocketUrl(conversationId) {
  const url = new URL(getApiBaseUrl(), window.location.href);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  url.pathname = `${url.pathname.replace(/\/?api\/?$/, "")}/ws/conversations/${conversationId}/`;
  url.search = "";
  url.hash = "";
  return url.toString();
}

export async function getMyProfile() {
  const data = await request("/accounts/profile/");
  return data.profile;
}

export async function updateMyProfile(changes) {
  const csrfToken = await request("/accounts/csrf/").then((data) => data.csrfToken);
  const data = await request("/accounts/profile/update/", {
    method: "PATCH",
    headers: { "X-CSRFToken": csrfToken },
    body: JSON.stringify(changes),
  });
  return data.profile;
}

export async function uploadMyAvatar(file) {
  const csrfToken = await request("/accounts/csrf/").then((data) => data.csrfToken);
  const formData = new FormData();
  formData.append("avatar", file);
  const data = await request("/accounts/profile/avatar/", {
    method: "POST",
    headers: { "X-CSRFToken": csrfToken },
    body: formData,
  });
  return data.profile;
}

export async function removeMyAvatar() {
  const csrfToken = await request("/accounts/csrf/").then((data) => data.csrfToken);
  const data = await request("/accounts/profile/avatar/", {
    method: "DELETE",
    headers: { "X-CSRFToken": csrfToken },
  });
  return data.profile;
}
