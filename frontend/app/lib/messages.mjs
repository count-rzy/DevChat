function staleSnapshot(current, incoming) {
  if (current.deleted_at && !incoming.deleted_at) return true;
  if (incoming.deleted_at) return false;
  const currentEdit = Date.parse(current.edited_at) || 0;
  const incomingEdit = Date.parse(incoming.edited_at) || 0;
  return currentEdit > incomingEdit;
}

export function mergeMessage(messages, message) {
  const merged = messages.some((item) => item.id === message.id)
    ? messages.map((item) => (item.id === message.id && !staleSnapshot(item, message) ? message : item))
    : [...messages, message];
  return merged.sort((left, right) => (
    new Date(left.created_at) - new Date(right.created_at) || left.id - right.id
  ));
}

export function messagePreview(previous, message) {
  if (previous && (previous.id > message.id || (previous.id === message.id
    && staleSnapshot({ ...previous, deleted_at: previous.is_deleted || previous.deleted_at }, message)))) return previous;
  return {
    id: message.id, content: message.content, sender_id: message.sender.id,
    created_at: message.created_at, edited_at: message.edited_at,
    deleted_at: message.deleted_at, is_deleted: Boolean(message.deleted_at),
  };
}
