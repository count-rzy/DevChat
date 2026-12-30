import assert from "node:assert/strict";
import test from "node:test";
import { mergeMessage, messagePreview } from "../app/lib/messages.mjs";

const original = { id: 1, content: "initial", created_at: "2026-12-30T10:00:00Z", edited_at: null, deleted_at: null };

test("late send/history snapshot cannot resurrect a server tombstone", () => {
  const deleted = { ...original, content: "", deleted_at: "2026-12-30T10:00:02Z", reactions: [] };
  assert.deepEqual(mergeMessage([deleted], original), [deleted]);
});

test("delayed older edit cannot replace a newer timestamped edit", () => {
  const older = { ...original, content: "first edit", edited_at: "2026-12-30T10:00:01Z" };
  const newer = { ...original, content: "second edit", edited_at: "2026-12-30T10:00:02Z" };
  assert.deepEqual(mergeMessage([newer], older), [newer]);
});

test("editing or reacting to an older message cannot replace the latest preview", () => {
  const latest = { id: 9, content: "latest", created_at: "2026-12-30T10:02:00Z" };
  assert.equal(messagePreview(latest, { ...original, sender: { id: 1 } }), latest);
});

test("late same-ID preview cannot resurrect a deleted latest message", () => {
  const deleted = { id: 1, content: "", is_deleted: true };
  assert.equal(messagePreview(deleted, { ...original, sender: { id: 1 } }), deleted);
});

test("newer message preview and legitimate same-time reaction snapshots still update", () => {
  const initial = { ...original, sender: { id: 1 }, reactions: [] };
  const reacted = { ...initial, reactions: [{ emoji: "👍", count: 1, reacted: true }] };
  assert.deepEqual(mergeMessage([initial], reacted), [reacted]);
  const preview = messagePreview({ id: 0 }, initial);
  assert.equal(preview.id, initial.id);
  assert.equal(preview.sender_id, 1);
});
