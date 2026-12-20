import test from "node:test";
import assert from "node:assert/strict";
import { adminDiscussions, adminVisitors } from "../lib/admin-lists.js";
import { matchesStatus, renewalDate } from "../frontend/src/lib/admin-overview.js";

const now = Date.parse("2026-12-01T12:00:00Z");
const day = 86400000;
test("expiring filter excludes expired, pending and non-member accounts", () => {
  const expiry = days => ({ memberUntil: new Date(now + days * day).toISOString() });
  const matches = (row, filter = "expiring") => matchesStatus("visitors", row, filter, now);
  assert.equal(matches(expiry(7)), true);
  assert.equal(matches(expiry(8)), false);
  assert.equal(matches(expiry(0)), false);
  assert.equal(matches(expiry(0), "expired"), true);
  assert.equal(matches({ ...expiry(2), pending: true }), false);
  assert.equal(matches({ memberUntil: null, member: false }), false);
  assert.equal(matches({ memberUntil: null }, "expired"), false);
});
test("renewal adds 30-day periods starting at the later of now or current expiry", () => {
  assert.equal(Date.parse(renewalDate(null, 1, now)), now + 30 * day);
  assert.equal(Date.parse(renewalDate("2026-11-01", 3, now)), now + 90 * day);
  assert.equal(Date.parse(renewalDate("2026-12-06T12:00:00Z", 1, now)), now + 35 * day);
});
test("admin discussion summary excludes drafts and requests reply counts only", async () => {
  const q = {
    select(fields) { assert.ok(fields.includes("forum_replies(count)")); return this; },
    neq(key, val) { assert.equal(key, "status"); assert.equal(val, "draft"); this.filtered = true; return this; },
    order() { return this; },
    limit(n) {
      assert.equal(n, 200);
      assert.equal(this.filtered, true);
      return { data: [0, 3].map(count => ({ id: count, title: "讨论", forum_replies: [{ count }] })) };
    },
  };
  const rows = await adminDiscussions({ from: () => q });
  assert.deepEqual(rows.filter(row => matchesStatus("discussions", row, "unanswered")).map(r => r.id), [0]);
});
test("missing optional username preserves membership and never returns password data", async () => {
  const db = { from: () => ({ select: fields => ({ order: () => fields.includes("username")
    ? { error: { code: "42703", message: "column visitors.username does not exist" } }
    : { data: [{ email: "test@example.org", password_hash: "secret", member_until: "2099-12-01" }] } }) }) };
  const [user] = await adminVisitors(db);
  assert.equal(user.member, true);
  assert.equal(user.pending, false);
  assert.equal(user.username, null);
  assert.ok(!JSON.stringify(user).includes("secret"));
});
