const test = require("node:test");
const assert = require("node:assert/strict");
const { findVisiblePost } = require("../lib/forum-post");

function lookup(data, actor, error = null) {
  const db = {
    from(table) { assert.equal(table, "forum_posts"); return this; },
    select(fields) { assert.equal(fields, "*"); return this; },
    eq(field, id) { assert.equal(field, "id"); assert.equal(id, "p1"); return this; },
    async maybeSingle() { return { data, error }; },
  };
  return findVisiblePost(db, "p1", actor);
}

test("legacy and published posts can be liked and replied to", async () => {
  for (const post of [{ id: "p1" }, { id: "p1", status: "published" }]) {
    assert.equal(await lookup(post, { email: "reader" }), post);
  }
});

test("drafts are visible only to their author or admin", async () => {
  const draft = { id: "p1", status: "draft", author_email: "writer" };
  assert.equal(await lookup(draft, { email: "reader" }), null);
  assert.equal(await lookup(draft, { email: "writer" }), draft);
  assert.equal(await lookup(draft, { isAdmin: true }), draft);
  assert.equal(await lookup({ ...draft, author_email: null }, { email: null }), null);
});

test("distinguish deleted posts from a database error", async () => {
  assert.equal(await lookup(null, {}), null);
  await assert.rejects(lookup(null, {}, new Error("db unavailable")), /db unavailable/);
});
