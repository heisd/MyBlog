const zlib = require("zlib");

const COMPRESSIBLE_TYPE = /^(?:text\/|application\/(?:json|javascript|xml|xhtml\+xml)|image\/svg\+xml)/i;
const MIN_COMPRESS_BYTES = 1024;

function securityHeaders() {
  return function applySecurityHeaders(req, res, next) {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    // Keep sandboxed repository HTML previews embeddable in the same-origin viewer iframe.
    if (!req.path.includes("/repo/preview/")) {
      res.setHeader("X-Frame-Options", "SAMEORIGIN");
    }
    next();
  };
}

function chooseEncoding(acceptEncoding) {
  const header = String(acceptEncoding || "").toLowerCase();
  if (header.includes("br")) return "br";
  if (header.includes("gzip")) return "gzip";
  return null;
}

/**
 * Lightweight zero-dependency Brotli/Gzip response compression for JSON/HTML/text APIs.
 * Skips SSE streams, no-transform responses, already-encoded payloads, and payloads < 1KB.
 */
function compressResponse() {
  return function applyCompression(req, res, next) {
    if (req.method === "HEAD") return next();
    const encoding = chooseEncoding(req.headers["accept-encoding"]);
    if (!encoding) return next();

    const originalSend = res.send.bind(res);
    res.send = function compressedSend(body) {
      if (
        res.headersSent ||
        res.getHeader("Content-Encoding") ||
        String(res.getHeader("Cache-Control") || "").includes("no-transform")
      ) {
        return originalSend(body);
      }

      const contentType = String(res.getHeader("Content-Type") || "");
      if (contentType.includes("text/event-stream")) {
        return originalSend(body);
      }

      let buf = null;
      if (Buffer.isBuffer(body)) {
        buf = body;
      } else if (typeof body === "string") {
        buf = Buffer.from(body, "utf8");
      } else {
        return originalSend(body);
      }

      if (buf.length < MIN_COMPRESS_BYTES) {
        return originalSend(body);
      }

      // If Content-Type wasn't explicitly set yet, string bodies default to text/html in Express.
      const effectiveType = contentType || (typeof body === "string" ? "text/html" : "");
      if (!COMPRESSIBLE_TYPE.test(effectiveType)) {
        return originalSend(body);
      }

      try {
        const compressed =
          encoding === "br"
            ? zlib.brotliCompressSync(buf, {
                params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 },
              })
            : zlib.gzipSync(buf, { level: 6 });

        if (compressed.length >= buf.length) {
          return originalSend(body);
        }

        res.vary("Accept-Encoding");
        res.setHeader("Content-Encoding", encoding);
        res.setHeader("Content-Length", String(compressed.length));
        return originalSend(compressed);
      } catch {
        return originalSend(body);
      }
    };
    next();
  };
}

module.exports = { securityHeaders, compressResponse };
