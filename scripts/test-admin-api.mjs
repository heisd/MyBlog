import test from "node:test";
import assert from "node:assert/strict";
import { adminApi, adminKey, verifyAdmin } from "../frontend/src/lib/admin-api.js";

function mockSession(t, token) {
  const data = new Map([["visitorAccessToken", "visitor"]]);
  if (token) data.set(adminKey, token);
  const redirects = [];
  globalThis.localStorage = { getItem: key => data.get(key), removeItem: key => data.delete(key) };
  globalThis.location = { replace: path => redirects.push(path) };
  t.after(() => { delete globalThis.localStorage; delete globalThis.location; });
  return { data, redirects };
}

test("a visitor credential alone cannot request the admin lists", async t => {
  const { data, redirects } = mockSession(t);
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json([]));
  await assert.rejects(adminApi("/api/admin/projects"));
  assert.equal(fetch.mock.callCount(), 0);
  assert.deepEqual(redirects, ["/admin-login"]);
  assert.equal(data.get("visitorAccessToken"), "visitor");
});

test("temporary service errors preserve the admin session for retry", async t => {
  const { data, redirects } = mockSession(t, "admin");
  t.mock.method(globalThis, "fetch", async () => new Response("", { status: 503 }));
  await assert.rejects(verifyAdmin());
  assert.equal(data.get(adminKey), "admin");
  assert.deepEqual(redirects, []);
});

test("invalid admin credential returns to login without removing visitor session", async t => {
  const { data, redirects } = mockSession(t, "old");
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response("", { status: 401 }));
  await assert.rejects(verifyAdmin());
  assert.equal(fetch.mock.calls[0].arguments[1].headers.Authorization, "Bearer old");
  assert.equal(data.has(adminKey), false);
  assert.equal(data.get("visitorAccessToken"), "visitor");
  assert.deepEqual(redirects, ["/admin-login"]);
});
