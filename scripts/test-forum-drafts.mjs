import test from "node:test";
import assert from "node:assert/strict";
import { forumDrafts } from "../frontend/src/lib/forum-drafts.js";

test("drafts survive reloads within one tab and stay separate by account and post", () => {
  const data = new Map();
  globalThis.sessionStorage = {
    getItem: key => data.get(key),
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key),
  };
  try {
    const author = forumDrafts("a");
    author.save(null, "title", "body");
    author.save("1", "", "response");
    assert.deepEqual(forumDrafts("a").read(null), { title: "title", content: "body" });
    assert.deepEqual(forumDrafts("b").read("1"), {});
    assert.deepEqual(author.read("2"), {});
    assert.equal(author.read("1").content, "response");
    author.save("1", "", "");
    assert.deepEqual(author.read("1"), {});
    assert.equal(author.read(null).title, "title");
  } finally { delete globalThis.sessionStorage; }
});
