import test from "node:test";
import assert from "node:assert/strict";
import { projectTarget } from "../frontend/src/lib/project-login.js";

test("sign-in can return only to a local project page", () => {
  globalThis.location = { origin: "https://blog.example" };
  try {
    for (const path of ["/projects", "/project/robot", "/project/robot?view=code#source"]) {
      assert.equal(projectTarget(path), path);
    }
    for (const path of [null, "", "/welcome", "/admin", "/project/../admin", "//other.example/projects", "https://other.example/projects"]) {
      assert.equal(projectTarget(path), null);
    }
  } finally {
    delete globalThis.location;
  }
});
