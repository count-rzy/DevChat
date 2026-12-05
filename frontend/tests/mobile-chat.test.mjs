import assert from "node:assert/strict";
import test from "node:test";
import { conversationIdFromSearch, conversationUrl, nearHistoryBottom, reconnectDelay } from "../app/lib/mobile-chat.mjs";

test("chat deep links accept only safe positive IDs and keep message text out of navigation", () => {
  assert.equal(conversationIdFromSearch("?chat=42"), 42);
  for (const search of ["", "?chat=-1", "?chat=0", "?chat=1.2", "?chat=1e3", "?chat=9007199254740992", "?chat=hello"]) {
    assert.equal(conversationIdFromSearch(search), null);
  }
  assert.equal(conversationUrl(42), "/?chat=42");
  assert.equal(conversationUrl(null), "/");
});

test("history follows new messages only near the bottom, with capped jittered retries", () => {
  assert.equal(nearHistoryBottom({scrollHeight: 2000,scrollTop: 1500,clientHeight: 500}),true);
  assert.equal(nearHistoryBottom({scrollHeight: 2000,scrollTop: 1000,clientHeight: 500}),false);
  for(const attempt of [0,1,5,10,100]) {
    const cap=Math.min(1000*2**Math.min(attempt,5),30000);
    const delay=reconnectDelay(attempt);
    assert(delay>=cap*0.8 && delay<=cap);
  }
});
