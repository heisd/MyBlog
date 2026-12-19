const test = require("node:test");
const assert = require("node:assert/strict");
const { followList } = require("../lib/follow-list");

function fixture() {
  const visitors = Array.from({ length: 16 }, (_, i) => ({ username: "name" + i, email: i + "@example.org", bio: "bio" + i }));
  const forum_follows = visitors.slice(1, 15).map((v, i) => ({
    follower_email: visitors[0].email, following_username: v.username, created_at: 20 - i,
  }));
  for (const i of [1, 15]) forum_follows.push({ follower_email: visitors[i].email, following_username: "name0", created_at: i });
  return {
    from(table) {
      let data = { visitors, forum_follows }[table];
      let head = false;
      return {
        select(_, options) { head = options?.head; return this; },
        eq(key, value) { data = data.filter(row => row[key] === value); return this; },
        in(key, values) { data = data.filter(row => values.includes(row[key])); return this; },
        order() { return this; },
        range(first, last) { return { count: data.length, data: data.slice(first, last + 1) }; },
        maybeSingle() { return { data: data[0] }; },
        then(resolve) { resolve({ data: head ? null : data, count: data.length }); },
      };
    },
  };
}

test("follow lists are viewer scoped, distinguish direction and do not expose email addresses", async () => {
  const db = fixture();
  const summary = await followList(db, "0@example.org", "summary");
  assert.equal(summary.following, 14);
  assert.equal(summary.followers, 2);
  assert.deepEqual(summary.items, []);
  const incoming = await followList(db, "0@example.org", "followers");
  assert.deepEqual(incoming.items.map(v => [v.username, v.isFollowing, v.followsYou]),
    [["name1", true, true], ["name15", false, true]]);
  assert.ok(!JSON.stringify(incoming).includes("@example.org"));
  const other = await followList(db, "15@example.org", "followers");
  assert.deepEqual(other.items, []);
  assert.equal(await followList(db, "deleted@example.org", "following"), null);
});

test("outgoing list is paginated with mutual flags and full counts", async () => {
  const db = fixture();
  const first = await followList(db, "0@example.org", "following");
  assert.equal(first.items.length, 12);
  assert.equal(first.items[0].followsYou, true);
  assert.equal(first.items[1].followsYou, false);
  const next = await followList(db, "0@example.org", "following", 2);
  assert.deepEqual(next.items.map(v => v.username), ["name13", "name14"]);
  assert.equal(next.following, 14);
  assert.ok(!JSON.stringify(first).includes("@example.org"));
});
