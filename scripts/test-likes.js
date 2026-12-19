const test = require("node:test");
const assert = require("node:assert/strict");
const { createProjectLikes } = require("../lib/project-likes");
const { likedContent } = require("../lib/liked-content");

test("project likes are unique per account, private, and removable", async () => {
  const files = new Set();
  const store = createProjectLikes({
    listBuckets: () => ({ data: [] }),
    createBucket: (_, options) => { assert.equal(options.public, false); return {}; },
    from: () => ({
      upload(name) { files.add(name); return {}; },
      remove(names) { names.forEach(name => files.delete(name)); return {}; },
      list(_, { search, offset, limit }) {
        return { data: [...files].filter(n => n.includes(search)).slice(offset, offset + limit).map(name => ({ name })) };
      },
    }),
  });
  const projects = [{ id: 1 }, { id: 2 }];
  await store.set(1, "a", true);
  assert.deepEqual(await store.set(1, "a", true), { liked: true, likeCount: 1 });
  assert.deepEqual(await store.set(1, "b", true), { liked: true, likeCount: 2 });
  await store.set(2, "a", true);
  assert.deepEqual((await store.read(projects, "b", true)).map(r => r.id), [1]);
  assert.equal((await store.read(projects, null))[0].liked, false);
  assert.deepEqual(await store.set(1, "b", false), { liked: false, likeCount: 1 });
  await store.removeProject(1);
  assert.equal(files.size, 1);
  await store.removeAccount("a");
  assert.equal(files.size, 0);
});

test("forum history is scoped to the viewer and excludes drafts and private keys", async () => {
  const query = {
    select() { return this; },
    eq(field, value) { assert.equal(field, "user_key"); assert.equal(value, "a"); return this; },
    order() { return this; },
    range() { return { data: [
      { created_at: "today", forum_posts: { id: 1, title: "published", author_username: "Yan" }, user_key: "a" },
      { forum_posts: { id: 2, status: "draft" } },
    ] }; },
  };
  assert.deepEqual(await likedContent({ from: () => query }, null, "a", "forum"),
    [{ id: 1, title: "published", author: "Yan", likedAt: "today" }]);
});
