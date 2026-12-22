// Motion decisions are independent of message objects and their update identity.
export function arrivingMessageIds(previous, conversationId, loadedId, messages) {
  if (loadedId !== conversationId || !conversationId) return { cursor: previous, ids: [] };
  const maximum = messages.reduce((id, message) => Math.max(id, message.id), 0);
  const ready = previous?.conversationId === conversationId;
  return {
    cursor: { conversationId, maximum: Math.max(ready ? previous.maximum : 0, maximum) },
    ids: ready ? messages.filter(message => message.id > previous.maximum).map(message => message.id) : [],
  };
}

export function scrollEdges(element) {
  return { top: element.scrollTop > 2, bottom: element.scrollHeight - element.clientHeight - element.scrollTop > 2 };
}
