const test = require("node:test");
const assert = require("node:assert/strict");
const zlib = require("zlib");
const express = require("express");
const { securityHeaders, compressResponse } = require("../lib/http-middleware");

async function withServer(setup, fn) {
  const app = express();
  app.use(securityHeaders());
  app.use(compressResponse());
  setup(app);
  const server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  const port = server.address().port;
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("securityHeaders sets hardening headers and exempts repo preview iframes", async () => {
  await withServer(
    (app) => {
      app.get("/normal", (req, res) => res.json({ ok: true }));
      app.get("/api/projects/x/repo/preview/index.html", (req, res) => res.send("<html>ok</html>"));
    },
    async (base) => {
      const normal = await fetch(base + "/normal");
      assert.equal(normal.headers.get("x-content-type-options"), "nosniff");
      assert.equal(normal.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
      assert.equal(normal.headers.get("x-frame-options"), "SAMEORIGIN");

      const preview = await fetch(base + "/api/projects/x/repo/preview/index.html");
      assert.equal(preview.headers.get("x-content-type-options"), "nosniff");
      assert.equal(preview.headers.get("x-frame-options"), null);
    }
  );
});

test("compressResponse compresses large JSON/HTML payloads and skips tiny or no-transform responses", async () => {
  const largePayload = { text: "Apple HIG layout optimization ".repeat(120) };
  await withServer(
    (app) => {
      app.get("/large", (req, res) => res.json(largePayload));
      app.get("/small", (req, res) => res.json({ ok: true }));
      app.get("/stream", (req, res) => {
        res.set("Cache-Control", "no-cache, no-transform");
        res.set("Content-Type", "text/event-stream; charset=utf-8");
        res.send("data: " + "x".repeat(2048) + "\n\n");
      });
    },
    async (base) => {
      const http = require("http");
      const getRaw = (path, acceptEncoding) =>
        new Promise((resolve, reject) => {
          const req = http.get(
            base + path,
            { headers: acceptEncoding ? { "Accept-Encoding": acceptEncoding } : {} },
            (res) => {
              const chunks = [];
              res.on("data", (c) => chunks.push(c));
              res.on("end", () => resolve({ headers: res.headers, body: Buffer.concat(chunks) }));
            }
          );
          req.on("error", reject);
        });

      const brRes = await getRaw("/large", "gzip, br");
      assert.equal(brRes.headers["content-encoding"], "br");
      assert.match(String(brRes.headers.vary || ""), /Accept-Encoding/i);
      assert.deepEqual(JSON.parse(zlib.brotliDecompressSync(brRes.body).toString("utf8")), largePayload);

      const gzipRes = await getRaw("/large", "gzip");
      assert.equal(gzipRes.headers["content-encoding"], "gzip");
      assert.deepEqual(JSON.parse(zlib.gunzipSync(gzipRes.body).toString("utf8")), largePayload);

      const smallRes = await getRaw("/small", "br, gzip");
      assert.equal(smallRes.headers["content-encoding"], undefined);

      const streamRes = await getRaw("/stream", "br, gzip");
      assert.equal(streamRes.headers["content-encoding"], undefined);
    }
  );
});
