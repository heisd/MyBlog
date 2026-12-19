const test = require("node:test");
const assert = require("node:assert/strict");
const { registrationCodes } = require("../lib/registration-codes");

test("registration code is email-bound, one use, and subject to cooldown", async () => {
  let clock = 0, code;
  const store = registrationCodes(() => clock);
  const deliver = value => { code = value; };
  assert.equal(await store.send("a", deliver), true);
  assert.match(code, /^\d{6}$/);
  assert.equal(await store.send("a", deliver), false);
  assert.equal(store.consume("b", code), false);
  assert.equal(store.consume("a", code), true);
  assert.equal(store.consume("a", code), false);
  clock += 60000;
  assert.equal(await store.send("a", deliver), true);
  clock += 600000;
  assert.equal(store.consume("a", code), false);
});

test("failed delivery allows retry, five wrong entries invalidate code", async () => {
  const store = registrationCodes();
  await assert.rejects(store.send("a", () => { throw new Error("unavailable"); }));
  let code;
  assert.equal(await store.send("a", value => { code = value; }), true);
  for (let i = 0; i < 5; i++) assert.equal(store.consume("a", "wrong"), false);
  assert.equal(store.consume("a", code), false);
});
