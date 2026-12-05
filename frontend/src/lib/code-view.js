const MARKDOWN_EXT = new Set(["md", "markdown", "mdown", "mkd", "mkdn", "mdwn", "mdtext"]);
const HTML_EXT = new Set(["html", "htm", "xhtml"]);

const ALLOWED_TAGS = new Set([
  "h1", "h2", "h3", "h4", "h5", "h6",
  "p", "br", "hr", "blockquote",
  "strong", "b", "em", "i", "s", "del", "mark", "sub", "sup",
  "code", "pre", "a", "img",
  "ul", "ol", "li",
  "table", "thead", "tbody", "tfoot", "tr", "th", "td",
  "section", "span", "div", "input",
]);

const DROP_TAGS = new Set([
  "script", "style", "iframe", "object", "embed", "link", "meta", "base",
  "form", "textarea", "noscript", "svg", "math", "canvas", "video", "audio",
  "source", "frame", "frameset", "applet", "template",
]);

export function viewKindForPath(filePath) {
  const name = String(filePath || "").split("/").pop() || "";
  const dot = name.lastIndexOf(".");
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
  if (MARKDOWN_EXT.has(ext)) return "markdown";
  if (HTML_EXT.has(ext)) return "html";
  return "source";
}

export function safeRepoPath(input) {
  if (input == null) return null;
  const raw = String(input).replace(/\\/g, "/");
  if (!raw || raw.includes("\0")) return null;
  const parts = [];
  for (const part of raw.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") return null;
    parts.push(part);
  }
  const path = parts.join("/");
  if (!path || path.length > 1024) return null;
  return path;
}

export function directoryOf(filePath) {
  const safe = safeRepoPath(filePath);
  if (!safe) return "";
  const index = safe.lastIndexOf("/");
  return index === -1 ? "" : safe.slice(0, index);
}

export function resolveRepoPath(dir, relative) {
  const base = safeRepoPath(dir) || "";
  const stack = base ? base.split("/") : [];
  const noQuery = String(relative || "").replace(/\\/g, "/").split("#")[0].split("?")[0];
  const pieces = noQuery.split("/");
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

function safeClass(value) {
  return String(value || "")
    .split(/\s+/)
    .filter((token) => /^[A-Za-z_][\w-]*$/.test(token))
    .join(" ");
}

function safeId(value) {
  const id = String(value || "");
  return /^[A-Za-z][\w:.-]*$/.test(id) ? id : "";
}

function safeAlign(node) {
  const style = node.getAttribute("style") || "";
  const match = /text-align:\s*(left|right|center)\b/i.exec(style);
  return match ? match[1].toLowerCase() : "";
}

function externalHref(value) {
  const raw = String(value || "").trim();
  if (!raw || /[\u0000-\u001F\u007F]/.test(raw)) return "";
  if (/^mailto:/i.test(raw)) return raw;
  try {
    const url = new URL(raw);
    if (url.protocol === "http:" || url.protocol === "https:") return url.href;
  } catch {
    return "";
  }
  return "";
}

function safeDataImage(value) {
  const compact = String(value || "").trim().replace(/[\u0000-\u001F\u007F\s]+/g, "");
  if (!/^data:image\/(?:png|jpeg|jpg|gif|webp);base64,[a-z0-9+/=]+$/i.test(compact)) return "";
  if (compact.length > 500000) return "";
  return compact;
}

function classifyHref(value, fileDir) {
  const raw = String(value || "").trim();
  if (!raw) return null;
  if (raw.startsWith("#") && !/^#\s*javascript:/i.test(raw)) return { kind: "hash", href: raw };
  const external = externalHref(raw);
  if (external) return { kind: "external", href: external };
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw) || raw.startsWith("//")) return null;
  const path = resolveRepoPath(fileDir, raw);
  if (!path) return null;
  return { kind: "repo", path };
}

function copyChildren(node, parent, fileDir) {
  node.childNodes.forEach((child) => {
    const copy = copyNode(child, fileDir);
    if (!copy) return;
    parent.appendChild(copy);
  });
}

function copyNode(node, fileDir) {
  if (node.nodeType === 3) return document.createTextNode(node.textContent);
  if (node.nodeType !== 1) return null;
  const tag = node.tagName.toLowerCase();
  if (DROP_TAGS.has(tag)) return null;
  if (!ALLOWED_TAGS.has(tag)) {
    const fragment = document.createDocumentFragment();
    copyChildren(node, fragment, fileDir);
    return fragment;
  }

  if (tag === "input") {
    if ((node.getAttribute("type") || "").toLowerCase() !== "checkbox") return null;
    const input = document.createElement("input");
    input.setAttribute("type", "checkbox");
    input.setAttribute("disabled", "");
    if (node.hasAttribute("checked")) input.setAttribute("checked", "");
    return input;
  }

  const el = document.createElement(tag);
  const className = safeClass(node.getAttribute("class"));
  if (className) el.setAttribute("class", className);
  const id = safeId(node.getAttribute("id"));
  if (id) el.setAttribute("id", id);
  const align = safeAlign(node);
  if (align && (tag === "th" || tag === "td" || tag === "p")) el.setAttribute("style", `text-align:${align}`);
  if (tag === "th" || tag === "td") {
    for (const name of ["colspan", "rowspan"]) {
      const span = Number(node.getAttribute(name));
      if (Number.isInteger(span) && span > 0 && span <= 20) el.setAttribute(name, String(span));
    }
  }
  if (tag === "a") {
    const href = classifyHref(node.getAttribute("href"), fileDir);
    const title = String(node.getAttribute("title") || "").slice(0, 300);
    if (title) el.setAttribute("title", title);
    if (!href) {
      const fragment = document.createDocumentFragment();
      copyChildren(node, fragment, fileDir);
      return fragment;
    }
    if (href.kind === "external") {
      el.setAttribute("href", href.href);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    } else if (href.kind === "hash") {
      el.setAttribute("href", href.href);
    } else {
      el.setAttribute("href", "#");
      el.setAttribute("data-cv-path", href.path);
    }
  }
  if (tag === "img") {
    const alt = node.getAttribute("alt");
    if (alt != null) el.setAttribute("alt", alt.slice(0, 300));
    const title = String(node.getAttribute("title") || "").slice(0, 300);
    if (title) el.setAttribute("title", title);
    const src = String(node.getAttribute("src") || "").trim();
    const external = externalHref(src);
    const dataImage = safeDataImage(src);
    if (external) el.setAttribute("src", external);
    else if (dataImage) el.setAttribute("src", dataImage);
    else if (src && !/^[a-z][a-z0-9+.-]*:/i.test(src) && !src.startsWith("//")) {
      const path = resolveRepoPath(fileDir, src);
      if (path) el.setAttribute("data-cv-src", path);
    }
  }

  if (tag !== "img" && tag !== "br" && tag !== "hr" && tag !== "input") {
    copyChildren(node, el, fileDir);
  }
  return el;
}

export function sanitizeMarkdownHtml(html, filePath) {
  if (typeof DOMParser === "undefined") return "";
  const doc = new DOMParser().parseFromString(String(html || ""), "text/html");
  const clean = document.createElement("div");
  copyChildren(doc.body, clean, directoryOf(filePath));
  return clean.innerHTML;
}
