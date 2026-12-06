import test from "node:test";
import assert from "node:assert/strict";
import { arrivingMessageIds, scrollEdges } from "../app/lib/motion.mjs";

test("initial history and switching conversations do not animate history", () => {
  const first = arrivingMessageIds(null, 7, 7, [{ id: 80 }, { id: 81 }]);
  assert.deepEqual(first.ids, []);
  assert.deepEqual(arrivingMessageIds(first.cursor, 8, 8, [{ id: 100 }]).ids, []);
});
test("live append animates only arrivals; edits/reactions and duplicate echoes do not", () => {
  const baseline = { conversationId: 7, maximum: 81 };
  const live = arrivingMessageIds(baseline, 7, 7, [{ id: 81 }, { id: 82 }]);
  assert.deepEqual(live.ids, [82]);
  assert.deepEqual(arrivingMessageIds(live.cursor, 7, 7, [{ id: 81, content: "edited" }, { id: 82, reactions: ["heart"] }]).ids, []);
});
test("pagination never replays history; reconnect batches include only newer IDs", () => {
  const baseline = { conversationId: 7, maximum: 81 };
  const older = arrivingMessageIds(baseline, 7, 7, [{ id: 1 }, { id: 80 }, { id: 81 }]);
  assert.deepEqual(older.ids, []);
  assert.deepEqual(arrivingMessageIds(older.cursor, 7, 7, [{ id: 1 }, { id: 81 }, { id: 83 }, { id: 84 }]).ids, [83, 84]);
});
test("loading a different conversation cannot advance the arrival cursor", () => {
  const baseline = { conversationId: 7, maximum: 81 };
  assert.equal(arrivingMessageIds(baseline, 8, 7, [{ id: 999 }]).cursor, baseline);
});
test("edge gradients reflect real scroll bounds including subpixel tolerance", () => {
  assert.deepEqual(scrollEdges({ scrollTop: 0, scrollHeight: 100, clientHeight: 100 }), { top: false, bottom: false });
  assert.deepEqual(scrollEdges({ scrollTop: 0, scrollHeight: 300, clientHeight: 100 }), { top: false, bottom: true });
  assert.deepEqual(scrollEdges({ scrollTop: 200, scrollHeight: 300, clientHeight: 100 }), { top: true, bottom: false });
});
