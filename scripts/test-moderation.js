const test = require("node:test");
const assert = require("node:assert/strict");
const { allowed, registerModeration } = require("../lib/moderation");
const { publicThreads } = require("../lib/admin-lists");

function response() {
  return {
    set() {},
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; },
  };
}
function query(result) {
  return { from() { return this; }, select() { return this; }, eq() { return this; }, maybeSingle() { return result; } };
}
test("ban checks block active tokens, deleted users and unavailable databases", async () => {
  for (const [result, code] of [
    [{ data: { banned: true } }, 403], [{ data: null }, 401], [{ error: { code: "timeout" } }, 503],
    [{ error: { code: "42703", message: "column visitors.banned does not exist" } }, undefined],
    [{ data: { banned: false } }, undefined],
  ]) {
    const res = response();
    assert.equal(await allowed(query(result), "a@example.org", res), code === undefined);
    assert.equal(res.code, code);
  }
});

test("missing pin column never drops draft filter", async () => {
  const orders = [];
  const db = { from() {
    const order = [];
    orders.push(order);
    return {
      select() { return this; },
      neq(k, v) { assert.deepEqual([k, v], ["status", "draft"]); this.filtered = true; return this; },
      order(key) { order.push(key); return this; },
      limit() {
        assert.ok(this.filtered);
        return order.includes("pinned") ? { error: { code: "42703", message: "column forum_posts.pinned does not exist" } } : { data: [] };
      },
    };
  }};
  assert.deepEqual(await publicThreads(db, "id"), { data: [] });
  assert.deepEqual(orders, [["pinned","created_at","id"], ["created_at","id"]]);
});

test("reports require a visible third-party post and trim reasons, management requires admin", async () => {
  const admin = () => {}, visitor = () => {};
  const routes = {};
  const add = (path, guard, handler) => {
    assert.equal(guard, path.startsWith("/api/admin/") ? admin : visitor);
    routes[path] = handler;
  };
  const post = { id: "t", author_email: "author", status: "published" };
  const db = query({ data: post });
  db.insert = row => { db.saved = row; return {}; };
  registerModeration({ get: add, post: add, patch: add }, db, admin, visitor, () => {});
  async function submit(email, reason) {
    const res = response();
    await routes["/api/forum/posts/:id/report"]({ params: { id: "t" }, visitor: { email }, body: { reason } }, res);
    return res.code;
  }
  assert.equal(await submit("author","spam"), 400);
  assert.equal(await submit("other"," "), 400);
  assert.equal(await submit("other","a".repeat(301)), 400);
  post.status = "draft";
  assert.equal(await submit("other","spam"), 404);
  assert.equal(db.saved, undefined);
  post.status = "published";
  assert.equal(await submit("other"," spam "), 201);
  assert.deepEqual(db.saved, { reporter: "other", post_id: "t", reason: "spam" });
  const res = response();
  db.rpc = () => ({ data: false });
  await routes["/api/admin/reports/:id"]({ params: { id: "r" }, body: { decision: "returned" } }, res);
  assert.equal(res.code, 409);
});
