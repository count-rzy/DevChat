export const MOBILE_CHAT_QUERY = "chat";

export function conversationIdFromSearch(search) {
  const value = new URLSearchParams(search).get(MOBILE_CHAT_QUERY);
  if (!value || !/^[1-9]\d*$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

export function conversationUrl(id) {
  return id === null ? "/" : `/?${MOBILE_CHAT_QUERY}=${id}`;
}

export function nearHistoryBottom(element) {
  return element.scrollHeight - element.scrollTop - element.clientHeight < 80;
}

export function reconnectDelay(attempt) {
  return Math.min(1000 * (2 ** Math.min(attempt, 5)), 30000) * (0.8 + Math.random() * 0.2);
}
