import test from "node:test";
import assert from "node:assert/strict";
import { viewKindForPath, resolveRepoPath, directoryOf } from "../frontend/src/lib/code-view.js";

test("view kind follows the file extension", () => {
  assert.equal(viewKindForPath("src/DEBUG_README.md"), "markdown");
  assert.equal(viewKindForPath("docs/Guide.MARKDOWN"), "markdown");
  assert.equal(viewKindForPath("notes.mdown"), "markdown");
  assert.equal(viewKindForPath("page.html"), "html");
  assert.equal(viewKindForPath("page.HTM"), "html");
  assert.equal(viewKindForPath("src/main.cpp"), "source");
  assert.equal(viewKindForPath("README"), "source");
  assert.equal(viewKindForPath(".gitignore"), "source");
});

test("relative markdown assets resolve from the file directory", () => {
  assert.equal(directoryOf("src/DEBUG_README.md"), "src");
  assert.equal(resolveRepoPath("src", "./images/a.png"), "src/images/a.png");
  assert.equal(resolveRepoPath("src", "../README.md"), "README.md");
  assert.equal(resolveRepoPath("", "../secret.md"), null);
  assert.equal(resolveRepoPath("docs", "other.md#section"), "docs/other.md");
});
