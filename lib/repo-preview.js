/**
 * 会员源码预览：短时票据 + 仓库文件代理。
 *
 * HTML 预览文档跑在独立源（CSP sandbox，且不含 allow-same-origin），
 * 因此页面自己的 CSS/JS 可以执行，但读不到博客的 localStorage、Cookie 和父页面 DOM。
 * 相对路径靠预览 URL 与仓库路径对齐来解析；根路径（/css/app.css）改写到本次预览根，
 * 避免打到博客本身。脚本正文不改写。
 */
const crypto = require("crypto");

const PREVIEW_TTL_MS = 30 * 60 * 1000;
const PREVIEW_MAX_HITS = 2000;
const PREVIEW_MAX_BYTES = 5 * 1024 * 1024;
const PREVIEW_CSP = "sandbox allow-scripts allow-forms allow-popups allow-modals";

const CONTENT_TYPES = {
  html: "text/html; charset=utf-8",
  htm: "text/html; charset=utf-8",
  xhtml: "application/xhtml+xml; charset=utf-8",
  css: "text/css; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  mjs: "text/javascript; charset=utf-8",
  cjs: "text/javascript; charset=utf-8",
  json: "application/json; charset=utf-8",
  map: "application/json; charset=utf-8",
  svg: "image/svg+xml",
  png: "image/png",
  apng: "image/apng",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  avif: "image/avif",
  ico: "image/x-icon",
  bmp: "image/bmp",
  woff: "font/woff",
  woff2: "font/woff2",
  ttf: "font/ttf",
  otf: "font/otf",
  eot: "application/vnd.ms-fontobject",
  mp4: "video/mp4",
  webm: "video/webm",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  ogg: "audio/ogg",
  pdf: "application/pdf",
  wasm: "application/wasm",
  txt: "text/plain; charset=utf-8",
  xml: "application/xml; charset=utf-8",
  webmanifest: "application/manifest+json",
};

const URL_ATTRS = new Set([
  "href",
  "src",
  "poster",
  "action",
  "cite",
  "background",
  "formaction",
  "data",
  "xlink:href",
]);

function createPreviewSessions() {
  const sessions = new Map();

  function prune(now) {
    for (const [key, value] of sessions) {
      if (!value || value.expires <= now) sessions.delete(key);
    }
  }

  return {
    mint(projectId) {
      const now = Date.now();
      prune(now);
      while (sessions.size > 400) {
        const oldest = sessions.keys().next().value;
        if (!oldest) break;
        sessions.delete(oldest);
      }
      const ticket = crypto.randomBytes(32).toString("hex");
      sessions.set(ticket, {
        projectId: String(projectId),
        expires: now + PREVIEW_TTL_MS,
        hits: 0,
      });
      return { ticket, expiresIn: PREVIEW_TTL_MS / 1000 };
    },
    read(ticket, projectId) {
      const key = String(ticket || "");
      const session = sessions.get(key);
      const now = Date.now();
      if (!session || session.expires <= now) {
        if (session) sessions.delete(key);
        return null;
      }
      if (String(session.projectId) !== String(projectId)) return null;
      session.hits += 1;
      if (session.hits > PREVIEW_MAX_HITS) return { limited: true };
      return session;
    },
  };
}

function decodeSegment(part) {
  let current = part;
  for (let i = 0; i < 3; i += 1) {
    if (!/%[0-9a-fA-F]{2}/.test(current)) return current;
    try {
      const next = decodeURIComponent(current);
      if (next === current) return current;
      current = next;
    } catch {
      return current;
    }
  }
  return current;
}

function safeRepoPath(input) {
  if (input == null) return null;
  const raw = String(input).replace(/\\/g, "/");
  if (!raw || raw.includes("\0")) return null;
  const parts = [];
  for (const part of raw.split("/")) {
    if (!part || part === ".") continue;
    const piece = decodeSegment(part);
    if (!piece || piece === ".") continue;
    if (piece === ".." || piece.includes("/") || piece.includes("\\") || piece.includes("\0")) return null;
    parts.push(piece);
  }
  const path = parts.join("/");
  if (!path || path.length > 1024) return null;
  return path;
}

function parentDir(filePath) {
  const safe = safeRepoPath(filePath);
  if (!safe) return "";
  const index = safe.lastIndexOf("/");
  return index === -1 ? "" : safe.slice(0, index);
}

function resolveRepoPath(dir, relative) {
  const base = safeRepoPath(dir) || "";
  const stack = base ? base.split("/") : [];
  const pieces = String(relative || "").replace(/\\/g, "/").split("/");
  for (const part of pieces) {
    if (!part || part === ".") continue;
    if (part === "..") {
      if (!stack.length) return null;
      stack.pop();
      continue;
    }
    if (part.includes("\0")) return null;
    stack.push(part);
  }
  const path = stack.join("/");
  return path.length > 1024 ? null : path;
}

function extensionOf(filePath) {
  const name = String(filePath || "").split("/").pop() || "";
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
}

function contentTypeFor(filePath) {
  return CONTENT_TYPES[extensionOf(filePath)] || "application/octet-stream";
}

function isPreviewDocument(contentType) {
  return /^text\/html\b/i.test(contentType)
    || contentType === "image/svg+xml"
    || /^application\/xhtml\+xml\b/i.test(contentType);
}

function withSlash(previewRoot) {
  const root = String(previewRoot || "");
  return root.endsWith("/") ? root : `${root}/`;
}

function previewRootPath(projectId, ticket) {
  return `/api/projects/${encodeURIComponent(String(projectId))}/repo/preview/${ticket}/`;
}

function mapAssetUrl(url, previewRoot) {
  const value = String(url ?? "").trim();
  const root = withSlash(previewRoot);
  if (!value || value.startsWith(root) || value.startsWith("#") || value.startsWith("//")) return value;
  const compact = value.replace(/[\u0000-\u001F\u007F\s]+/g, "");
  if (/^[a-z][a-z0-9+.-]*:/i.test(compact)) return value;
  if (value.startsWith("/")) return root + value.replace(/^\/+/, "");
  return value;
}

function mapBaseHref(href, previewRoot, fileDir) {
  const root = withSlash(previewRoot);
  const value = String(href || "").trim();
  if (!value) return root + (fileDir ? `${fileDir}/` : "");
  if (value.startsWith("#") || value.startsWith("//") || /^[a-z][a-z0-9+.-]*:/i.test(value)) return value;
  if (value.startsWith("/")) return mapAssetUrl(value, root);
  const hashAt = value.indexOf("#");
  const hash = hashAt >= 0 ? value.slice(hashAt) : "";
  const beforeHash = hashAt >= 0 ? value.slice(0, hashAt) : value;
  const queryAt = beforeHash.indexOf("?");
  const query = queryAt >= 0 ? beforeHash.slice(queryAt) : "";
  const pathPart = queryAt >= 0 ? beforeHash.slice(0, queryAt) : beforeHash;
  const trailing = pathPart.endsWith("/");
  const resolved = resolveRepoPath(fileDir, pathPart);
  if (resolved == null) return root;
  let url = root + resolved;
  if ((trailing || !resolved) && !url.endsWith("/")) url += "/";
  if (!resolved) url = root;
  return url + query + hash;
}

function rewriteSrcset(value, previewRoot) {
  return String(value).split(",").map((part) => {
    const leading = part.match(/^\s*/)?.[0] || "";
    const trimmed = part.trim();
    if (!trimmed) return part;
    const match = /^(\S+)([\s\S]*)$/.exec(trimmed);
    if (!match) return part;
    return leading + mapAssetUrl(match[1], previewRoot) + (match[2] || "");
  }).join(",");
}

function rewriteMetaRefresh(value, previewRoot) {
  return String(value).replace(/url\s*=\s*(['"]?)([^'">;\s]+)\1/i, (full, quote, url) => {
    const mapped = mapAssetUrl(url, previewRoot);
    if (mapped === url) return full;
    return `url=${quote}${mapped}${quote}`;
  });
}

function rewriteCss(css, previewRoot) {
  const root = withSlash(previewRoot);
  const withUrls = String(css || "").replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (full, quote, url) => {
    const mapped = mapAssetUrl(url.trim(), root);
    if (mapped === url.trim()) return full;
    return `url(${quote}${mapped}${quote})`;
  });
  return withUrls.replace(/@import\s+(['"])([^'"]+)\1/gi, (full, quote, url) => {
    const mapped = mapAssetUrl(url.trim(), root);
    if (mapped === url.trim()) return full;
    return `@import ${quote}${mapped}${quote}`;
  });
}

function rewriteAttrString(tagName, attrs, ctx) {
  const tag = String(tagName || "").toLowerCase();
  const refresh = tag === "meta" && /http-equiv\s*=\s*(['"])refresh\1/i.test(attrs);
  return String(attrs || "").replace(
    /([^\s=]+)(\s*=\s*)("[^"]*"|'[^']*'|[^\s"'>]+)?/g,
    (full, attr, eq, rawValue) => {
      if (!eq || rawValue == null) return full;
      const quote = rawValue[0] === '"' || rawValue[0] === "'" ? rawValue[0] : "";
      const value = quote ? rawValue.slice(1, -1) : rawValue;
      const key = String(attr).toLowerCase();
      let mapped = value;
      if (key === "style") mapped = rewriteCss(value, ctx.previewRoot);
      else if (key === "srcset") mapped = rewriteSrcset(value, ctx.previewRoot);
      else if (tag === "base" && key === "href") mapped = mapBaseHref(value, ctx.previewRoot, ctx.fileDir);
      else if (refresh && key === "content") mapped = rewriteMetaRefresh(value, ctx.previewRoot);
      else if (URL_ATTRS.has(key)) mapped = mapAssetUrl(value, ctx.previewRoot);
      if (mapped === value) return full;
      return `${attr}${eq}${quote}${mapped}${quote}`;
    }
  );
}

function rewriteStartTag(tag, ctx) {
  const match = /^<([^\s/>]+)([\s\S]*?)(\/?)>$/.exec(tag);
  if (!match) return tag;
  return `<${match[1]}${rewriteAttrString(match[1], match[2], ctx)}${match[3]}>`;
}

function findTagEnd(html, start) {
  let quote = "";
  for (let i = start; i < html.length; i += 1) {
    const ch = html[i];
    if (quote) {
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === ">") return i;
  }
  return -1;
}

function isNameEnd(ch) {
  return !ch || /[\s/>]/.test(ch);
}

function rewriteHtml(html, options = {}) {
  const source = String(html || "");
  const previewRoot = withSlash(options.previewRoot);
  const fileDir = parentDir(options.filePath || "");
  const ctx = { previewRoot, fileDir };
  const lower = source.toLowerCase();
  let out = "";
  let i = 0;

  while (i < source.length) {
    if (source.startsWith("<!--", i)) {
      const end = source.indexOf("-->", i + 4);
      const stop = end === -1 ? source.length : end + 3;
      out += source.slice(i, stop);
      i = stop;
      continue;
    }
    if (source[i] !== "<") {
      out += source[i];
      i += 1;
      continue;
    }

    if (lower.startsWith("<script", i) && isNameEnd(source[i + 7])) {
      const openEnd = findTagEnd(source, i);
      if (openEnd === -1) {
        out += source.slice(i);
        break;
      }
      const open = rewriteStartTag(source.slice(i, openEnd + 1), ctx);
      const closeAt = lower.indexOf("</script", openEnd + 1);
      if (closeAt === -1) {
        out += open + source.slice(openEnd + 1);
        break;
      }
      const closeEnd = findTagEnd(source, closeAt);
      const stop = closeEnd === -1 ? source.length : closeEnd + 1;
      out += open + source.slice(openEnd + 1, closeAt) + source.slice(closeAt, stop);
      i = stop;
      continue;
    }

    if (lower.startsWith("<style", i) && isNameEnd(source[i + 6])) {
      const openEnd = findTagEnd(source, i);
      if (openEnd === -1) {
        out += source.slice(i);
        break;
      }
      const closeAt = lower.indexOf("</style", openEnd + 1);
      if (closeAt === -1) {
        out += rewriteStartTag(source.slice(i, openEnd + 1), ctx) + rewriteCss(source.slice(openEnd + 1), previewRoot);
        break;
      }
      const closeEnd = findTagEnd(source, closeAt);
      const stop = closeEnd === -1 ? source.length : closeEnd + 1;
      out += rewriteStartTag(source.slice(i, openEnd + 1), ctx)
        + rewriteCss(source.slice(openEnd + 1, closeAt), previewRoot)
        + source.slice(closeAt, stop);
      i = stop;
      continue;
    }

    const tagEnd = findTagEnd(source, i);
    if (tagEnd === -1) {
      out += source.slice(i);
      break;
    }
    const tag = source.slice(i, tagEnd + 1);
    if (/^<\s*\//.test(tag) || /^<!/.test(tag) || /^<\?/.test(tag)) out += tag;
    else out += rewriteStartTag(tag, ctx);
    i = tagEnd + 1;
  }

  return out;
}

function applyPreviewHeaders(res, { documentPolicy = false } = {}) {
  if (documentPolicy) res.setHeader("Content-Security-Policy", PREVIEW_CSP);
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Content-Disposition", "inline");
  res.setHeader("X-Robots-Tag", "noindex");
  res.setHeader("Access-Control-Allow-Origin", "*");
}

function sendPreviewText(res, status, message, documentPolicy = false) {
  applyPreviewHeaders(res, { documentPolicy });
  res.status(status).type("text/plain; charset=utf-8").send(message);
}

function registerRepoPreviewRoutes(app, deps) {
  const sessions = deps.sessions || createPreviewSessions();
  const resolveRepo = deps.resolveRepo;
  const fetchFile = deps.fetchFile;
  const githubConfigured = deps.githubConfigured || (() => true);
  const guard = deps.authorize || deps.requireMember;
  if (!guard) throw new Error("preview route needs authorize or requireMember");

  app.post("/api/projects/:id/repo/preview-session", guard, async (req, res) => {
    try {
      if (!deps.authorize && !githubConfigured()) {
        return res.status(503).json({ message: "源码浏览尚未配置（缺少 GitHub Token）。" });
      }
      const repo = await resolveRepo(req.params.id);
      if (!repo) return res.status(404).json({ message: "该项目未设置 GitHub 仓库链接。" });
      return res.json(sessions.mint(req.params.id));
    } catch (error) {
      console.error("preview session failed:", error.message);
      return res.status(500).json({ message: "无法开启预览，请稍后再试。" });
    }
  });

  app.get(/^\/api\/projects\/([^/]+)\/repo\/preview\/([^/]+)\/(.+)$/, async (req, res) => {
    const projectId = req.params[0];
    const ticket = req.params[1];
    const rawPath = req.params[2];
    if (!/^[a-f0-9]{64}$/.test(ticket)) {
      return sendPreviewText(res, 401, "预览已过期，请重新打开文件。");
    }
    const session = sessions.read(ticket, projectId);
    if (!session) return sendPreviewText(res, 401, "预览已过期，请重新打开文件。");
    if (session.limited) return sendPreviewText(res, 429, "预览请求过多，请重新打开文件。");

    const filePath = safeRepoPath(rawPath);
    if (!filePath) return sendPreviewText(res, 400, "路径不合法。");

    try {
      const file = await fetchFile(projectId, filePath);
      if (!file || !file.bytes) return sendPreviewText(res, 404, "文件不存在。");
      if (file.bytes.length > PREVIEW_MAX_BYTES) return sendPreviewText(res, 413, "文件过大，无法预览。");

      const contentType = contentTypeFor(filePath);
      const root = previewRootPath(projectId, ticket);
      let body = file.bytes;
      const documentPolicy = isPreviewDocument(contentType);
      if (documentPolicy) {
        body = Buffer.from(rewriteHtml(body.toString("utf8"), { previewRoot: root, filePath }), "utf8");
      } else if (/^text\/css\b/i.test(contentType)) {
        body = Buffer.from(rewriteCss(body.toString("utf8"), root), "utf8");
      }
      applyPreviewHeaders(res, { documentPolicy });
      res.setHeader("Content-Type", contentType);
      return res.status(200).send(body);
    } catch (error) {
      if (error && error.code === "TOO_LARGE") return sendPreviewText(res, 413, "文件过大，无法预览。");
      console.error("preview file failed:", error.message);
      return sendPreviewText(res, 502, "读取文件失败，请稍后再试。");
    }
  });

  return sessions;
}

module.exports = {
  PREVIEW_CSP,
  PREVIEW_MAX_BYTES,
  createPreviewSessions,
  safeRepoPath,
  parentDir,
  resolveRepoPath,
  contentTypeFor,
  previewRootPath,
  mapAssetUrl,
  mapBaseHref,
  rewriteCss,
  rewriteHtml,
  registerRepoPreviewRoutes,
};
