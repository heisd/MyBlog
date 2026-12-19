const test = require("node:test");
const assert = require("node:assert/strict");
const {
  classifyRepoVisibility,
  repoReadDecision,
  shapeRepoFields,
  LOGIN_MESSAGE,
  TOKEN_MESSAGE,
} = require("../lib/repo-access");

test("a token 404 is a private or missing repo, not a public one", () => {
  assert.deepEqual(classifyRepoVisibility({
    tokenStatus: 404,
    hasToken: true,
    publicBranch: "",
  }), { state: "hidden", auth: true });
  assert.equal(classifyRepoVisibility({
    tokenStatus: 200,
    tokenPrivate: false,
    hasToken: true,
  }).state, "public");
  assert.equal(classifyRepoVisibility({
    tokenStatus: 200,
    tokenPrivate: true,
    hasToken: true,
  }).state, "private");
  const fallback = classifyRepoVisibility({
    tokenStatus: 404,
    hasToken: true,
    publicBranch: "main",
  });
  assert.equal(fallback.state, "public");
  assert.equal(fallback.auth, false);
});

test("public repositories stay readable without a login", () => {
  assert.equal(repoReadDecision({ visibility: "public", loggedIn: false }), null);
  assert.equal(repoReadDecision({ visibility: "public", loggedIn: true }), null);
  assert.deepEqual(shapeRepoFields({
    repoUrl: "https://github.com/heisd/lebai",
    visibility: "public",
    loggedIn: false,
  }), {
    repoUrl: "https://github.com/heisd/lebai",
    repoLocked: false,
    repoLogin: false,
  });
});

test("private repositories require a login and hide the URL until then", () => {
  const denied = repoReadDecision({ visibility: "private", loggedIn: false });
  assert.equal(denied.status, 401);
  assert.equal(denied.code, "LOGIN_REQUIRED");
  assert.equal(denied.message, LOGIN_MESSAGE);
  assert.equal(denied.message.includes("Token"), false);
  assert.equal(repoReadDecision({ visibility: "private", loggedIn: true }), null);
  assert.deepEqual(shapeRepoFields({
    repoUrl: "https://github.com/heisd/ESP32Control",
    visibility: "private",
    loggedIn: false,
  }), {
    repoUrl: null,
    repoLocked: false,
    repoLogin: true,
  });
  assert.equal(shapeRepoFields({
    repoUrl: "https://github.com/heisd/ESP32Control",
    visibility: "private",
    loggedIn: true,
  }).repoUrl, "https://github.com/heisd/ESP32Control");
});

test("logged-out visitors never see the token error when access is unknown", () => {
  for (const visibility of ["hidden", "token-denied", "no-token", "upstream"]) {
    const denied = repoReadDecision({ visibility, loggedIn: false });
    assert.equal(denied.code, "LOGIN_REQUIRED");
    assert.equal(denied.message.includes("Token"), false);
    assert.equal(shapeRepoFields({
      repoUrl: "https://github.com/heisd/MicroRosSystem",
      visibility,
      loggedIn: false,
    }).repoUrl, null);
  }
});

test("a logged-in reader gets a safe token hint only when the token cannot read the repo", () => {
  const hidden = repoReadDecision({ visibility: "hidden", loggedIn: true });
  assert.equal(hidden.status, 502);
  assert.equal(hidden.code, "REPO_TOKEN");
  assert.equal(hidden.message, TOKEN_MESSAGE);
  assert.equal(hidden.message.includes("ghp_"), false);
  const missing = repoReadDecision({ visibility: "no-token", loggedIn: true });
  assert.equal(missing.status, 503);
  assert.equal(missing.code, "NO_TOKEN");
});

test("self-service registration does not grant private repository access", () => {
  const { hasPrivateAccess } = require("../lib/repo-access");
  assert.equal(hasPrivateAccess({ created_at: "2026-12-18" }), true);
  assert.equal(hasPrivateAccess({ created_at: "2026-12-20" }), false);
  assert.equal(hasPrivateAccess({ created_at: "2026-12-20", member_until: "2027-01-01" }, Date.parse("2026-12-21")), true);
  const viewer = { loggedIn: true, privateAccess: false };
  assert.equal(repoReadDecision({ ...viewer, visibility: "private" }).status, 403);
  assert.equal(repoReadDecision({ ...viewer, visibility: "public" }), null);
  assert.equal(shapeRepoFields({ ...viewer, visibility: "private", repoUrl: "private" }).repoUrl, null);
});
