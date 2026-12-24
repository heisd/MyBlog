import test from "node:test";
import assert from "node:assert/strict";
import { getApiBase, apiUrl } from "../frontend/src/lib/api-base.js";

test("getApiBase uses same-origin on localhost and Render, and remote backend elsewhere", () => {
  const prev = globalThis.location;
  try {
    globalThis.location = { hostname: "localhost" };
    assert.equal(getApiBase(), "");
    assert.equal(apiUrl("/api/projects"), "/api/projects");

    globalThis.location = { hostname: "127.0.0.1" };
    assert.equal(getApiBase(), "");

    globalThis.location = { hostname: "myblogbackend-njns.onrender.com" };
    assert.equal(getApiBase(), "");

    globalThis.location = { hostname: "my-blog-heisd.vercel.app" };
    assert.equal(getApiBase(), "https://myblogbackend-njns.onrender.com");
    assert.equal(apiUrl("/api/projects"), "https://myblogbackend-njns.onrender.com/api/projects");

    delete globalThis.location;
    assert.equal(getApiBase(), "https://myblogbackend-njns.onrender.com");
  } finally {
    if (prev === undefined) delete globalThis.location;
    else globalThis.location = prev;
  }
});
