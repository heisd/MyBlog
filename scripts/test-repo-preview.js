const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const express = require("express");
const {
  PREVIEW_CSP,
  safeRepoPath,
  resolveRepoPath,
  contentTypeFor,
  rewriteHtml,
  rewriteCss,
  registerRepoPreviewRoutes,
} = require("../lib/repo-preview");

const ROOT = "/api/projects/demo/repo/preview/" + "ab".repeat(32) + "/";

test("safeRepoPath rejects traversal and keeps normal paths", () => {
  assert.equal(safeRepoPath("src/DEBUG_README.md"), "src/DEBUG_README.md");
  assert.equal(safeRepoPath("/src/app.js"), "src/app.js");
  assert.equal(safeRepoPath("docs/../secret"), null);
  assert.equal(safeRepoPath("../etc/passwd"), null);
  assert.equal(safeRepoPath("foo/../../x"), null);
  assert.equal(safeRepoPath("docs/%2e%2e/server.js"), null);
  assert.equal(safeRepoPath("docs/%252e%252e/server.js"), null);
  assert.equal(safeRepoPath("foo/./bar"), "foo/bar");
  assert.equal(safeRepoPath("a\\b"), "a/b");
  assert.equal(safeRepoPath("bad\0name"), null);
});

test("resolveRepoPath stays inside the repo", () => {
  assert.equal(resolveRepoPath("docs/guide", "../assets/app.css"), "docs/assets/app.css");
  assert.equal(resolveRepoPath("", "../nope.png"), null);
  assert.equal(resolveRepoPath("docs", "./images/a.png"), "docs/images/a.png");
});

test("content types keep css and js executable by the browser", () => {
  assert.match(contentTypeFor("docs/index.html"), /^text\/html/);
  assert.match(contentTypeFor("page.htm"), /^text\/html/);
  assert.match(contentTypeFor("css/app.css"), /^text\/css/);
  assert.match(contentTypeFor("js/app.js"), /^text\/javascript/);
  assert.equal(contentTypeFor("img/a.png"), "image/png");
  assert.equal(contentTypeFor("font/a.woff2"), "font/woff2");
});

test("rewriteHtml points root-relative assets at the preview and leaves script text alone", () => {
  const html = `<!DOCTYPE html>
<html>
<head>
  <base href="/">
  <link rel="stylesheet" href="/css/app.css">
  <link rel="stylesheet" href="local.css">
  <link rel="stylesheet" href="https://cdn.example.com/x.css">
  <script src="/js/app.js"></script>
  <script src="./rel.js"></script>
  <script>
    const html = '<a href="/should-not-change">';
    parent.document.title = "pwned";
  </script>
</head>
<body>
  <img src="/img/a.png" alt="">
  <img src="rel.png">
  <a href="/docs/index.html">docs</a>
  <div style="background:url(/bg.png)">x</div>
  <style>
    .a { background: url(/from-style.png); }
    @import "/imported.css";
    .b { background: url("./ok.png"); }
  </style>
</body>
</html>`;
  const out = rewriteHtml(html, { previewRoot: ROOT, filePath: "docs/guide/index.html" });
  assert.match(out, new RegExp(`<base href="${ROOT.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}">`));
  assert.match(out, new RegExp(`href="${ROOT}css/app.css"`));
  assert.match(out, /href="local\.css"/);
  assert.match(out, /href="https:\/\/cdn\.example\.com\/x\.css"/);
  assert.match(out, new RegExp(`src="${ROOT}js/app\\.js"`));
  assert.match(out, /src="\.\/rel\.js"/);
  assert.match(out, /href="\/should-not-change"/);
  assert.match(out, /parent\.document\.title = "pwned"/);
  assert.match(out, new RegExp(`src="${ROOT}img/a\\.png"`));
  assert.match(out, /src="rel\.png"/);
  assert.match(out, new RegExp(`href="${ROOT}docs/index\\.html"`));
  assert.match(out, new RegExp(`url\\(${ROOT}bg\\.png\\)`));
  assert.match(out, new RegExp(`url\\(${ROOT}from-style\\.png\\)`));
  assert.match(out, new RegExp(`@import "${ROOT}imported\\.css"`));
  assert.match(out, /url\("\.\/ok\.png"\)/);
  assert.doesNotMatch(out, /allow-same-origin/);
});

test("rewriteHtml remaps a relative base href without touching an external one", () => {
  const relative = rewriteHtml('<base href="../assets/">', {
    previewRoot: ROOT,
    filePath: "docs/guide/index.html",
  });
  assert.match(relative, new RegExp(`href="${ROOT}docs/assets/"`));
  const external = rewriteHtml('<base href="https://cdn.example.com/lib/">', {
    previewRoot: ROOT,
    filePath: "index.html",
  });
  assert.match(external, /href="https:\/\/cdn\.example\.com\/lib\/"/);
});

test("rewriteCss rewrites root-relative urls only", () => {
  const css = '@import "/base.css"; .a{background:url(/img/a.png)} .b{background:url(./b.png)} .c{background:url("https://cdn.example.com/c.png")}';
  const out = rewriteCss(css, ROOT);
  assert.match(out, new RegExp(`@import "${ROOT}base\\.css"`));
  assert.match(out, new RegExp(`url\\(${ROOT}img/a\\.png\\)`));
  assert.match(out, /url\(\.\/b\.png\)/);
  assert.match(out, /url\("https:\/\/cdn\.example\.com\/c\.png"\)/);
});

function listen(app) {
  return new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => resolve(server));
  });
}

function requestRaw(port, path) {
  return new Promise((resolve, reject) => {
    const req = http.request({ hostname: "127.0.0.1", port, path, method: "GET" }, (res) => {
      const chunks = [];
      res.on("data", (chunk) => chunks.push(chunk));
      res.on("end", () => {
        resolve({
          status: res.statusCode,
          headers: {
            get(name) {
              const value = res.headers[String(name).toLowerCase()];
              return Array.isArray(value) ? value.join(", ") : value || null;
            },
          },
          async text() { return Buffer.concat(chunks).toString("utf8"); },
          async arrayBuffer() { return Buffer.concat(chunks); },
          async json() { return JSON.parse(Buffer.concat(chunks).toString("utf8")); },
        });
      });
    });
    req.on("error", reject);
    req.end();
  });
}

async function withPreviewApp(files, fn) {
  const app = express();
  registerRepoPreviewRoutes(app, {
    requireMember(req, res, next) {
      if (req.get("x-test-member") !== "yes") return res.status(401).json({ message: "no" });
      return next();
    },
    githubConfigured: () => true,
    resolveRepo: async (id) => (id === "demo" ? { owner: "heisd", repo: "lebai" } : null),
    fetchFile: async (_id, filePath) => {
      if (!Object.prototype.hasOwnProperty.call(files, filePath)) return null;
      const value = files[filePath];
      return { bytes: Buffer.isBuffer(value) ? value : Buffer.from(value) };
    },
  });
  const server = await listen(app);
  try {
    const port = server.address().port;
    await fn((path, options = {}) => {
      if (options.raw) return requestRaw(port, path);
      return fetch(`http://127.0.0.1:${port}${path}`, options);
    }, port);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("preview route serves css and js and sandboxes html without the member session", async () => {
  const html = `<!doctype html><link rel="stylesheet" href="/assets/extra.css"><script src="./preview.js"></script><script>parent.document.title="pwned"</script>`;
  await withPreviewApp({
    "index.html": html,
    "preview.js": 'document.body.dataset.ran = "1";',
    "assets/extra.css": "h1{color:rgb(142, 67, 23)}",
    "dot.png": Buffer.from([0xff, 0xd8, 0xff, 0xd9]),
  }, async (request) => {
    const denied = await request("/api/projects/demo/repo/preview-session", { method: "POST" });
    assert.equal(denied.status, 401);

    const minted = await request("/api/projects/demo/repo/preview-session", {
      method: "POST",
      headers: { "x-test-member": "yes" },
    });
    assert.equal(minted.status, 200);
    const { ticket } = await minted.json();
    assert.match(ticket, /^[a-f0-9]{64}$/);

    const page = await request(`/api/projects/demo/repo/preview/${ticket}/index.html`);
    assert.equal(page.status, 200);
    assert.match(page.headers.get("content-type"), /text\/html/);
    const csp = page.headers.get("content-security-policy");
    assert.equal(csp, PREVIEW_CSP);
    assert.equal(csp.includes("allow-same-origin"), false);
    assert.equal(csp.includes("allow-scripts"), true);
    assert.equal(page.headers.get("access-control-allow-origin"), "*");
    assert.equal(page.headers.get("referrer-policy"), "no-referrer");
    const body = await page.text();
    assert.match(body, /parent\.document\.title="pwned"/);
    assert.match(body, /src="\.\/preview\.js"/);
    assert.match(body, new RegExp(`href="/api/projects/demo/repo/preview/${ticket}/assets/extra\\.css"`));

    const script = await request(`/api/projects/demo/repo/preview/${ticket}/preview.js`);
    assert.equal(script.status, 200);
    assert.match(script.headers.get("content-type"), /javascript/);
    assert.equal(script.headers.get("content-security-policy"), null);
    assert.match(await script.text(), /dataset\.ran/);

    const css = await request(`/api/projects/demo/repo/preview/${ticket}/assets/extra.css`);
    assert.equal(css.status, 200);
    assert.match(css.headers.get("content-type"), /text\/css/);
    assert.match(await css.text(), /rgb\(142, 67, 23\)/);

    const image = await request(`/api/projects/demo/repo/preview/${ticket}/dot.png`);
    assert.equal(image.status, 200);
    assert.equal(image.headers.get("content-type"), "image/png");
    const bytes = Buffer.from(await image.arrayBuffer());
    assert.deepEqual([...bytes], [0xff, 0xd8, 0xff, 0xd9]);

    const crossed = await request(`/api/projects/other/repo/preview/${ticket}/index.html`);
    assert.equal(crossed.status, 401);
    const escaped = await request(`/api/projects/demo/repo/preview/${ticket}/docs/../../server.js`, { raw: true });
    assert.equal(escaped.status, 400);
    assert.equal(await escaped.text(), "路径不合法。");
    const encoded = await request(`/api/projects/demo/repo/preview/${ticket}/docs/%2e%2e/server.js`, { raw: true });
    assert.equal(encoded.status, 400);
  });
});
