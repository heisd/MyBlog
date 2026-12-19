import { projectLoginUrl } from "../lib/project-login.js";
import { likeButton, bindLikes } from "../lib/like-button.js";
import x2Diagram from "../components/x2-diagram.html?raw";
import "../styles/x2.css";
import { presentProject, projectSummaryHtml, usesX2Diagram } from "../lib/project-copy.js";
import { canonicalizeTags } from "../lib/project-filters.js";
import { readHeaderOffset } from "../lib/header-offset.js";
import "../lib/md-html.js";
import { sanitizeMarkdownHtml, viewKindForPath } from "../lib/code-view.js";

export function startPage() {
  const stops = [];
  const docAdd = Document.prototype.addEventListener;
  const docRemove = Document.prototype.removeEventListener;
  const winAdd = Window.prototype.addEventListener;
  const winRemove = Window.prototype.removeEventListener;
  let patched = false;
  try {
    document.addEventListener = function (type, fn, opts) {
      docAdd.call(document, type, fn, opts);
      stops.push(() => docRemove.call(document, type, fn, opts));
    };
    window.addEventListener = function (type, fn, opts) {
      winAdd.call(window, type, fn, opts);
      stops.push(() => winRemove.call(window, type, fn, opts));
    };
    patched = true;
  } catch {
    patched = false;
  }
  try {
    const API_BASE = (location.hostname === "localhost" || location.hostname === "127.0.0.1")
      ? location.origin
      : "https://myblogbackend-njns.onrender.com";
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let prevUrl = null;
    let nextUrl = null;

    function leaveTo(url) {
      if (!url) return;
      if (reduceMotion) {
        window.location.href = url;
        return;
      }
      document.body.classList.add("leaving");
      setTimeout(() => { window.location.href = url; }, 400);
    }

    function accessHeaders() {
      const headers = {};
      const visitor = localStorage.getItem("visitorAccessToken");
      if (visitor) headers["X-Access-Token"] = visitor;
      const admin = localStorage.getItem("adminToken");
      if (admin) headers["Authorization"] = `Bearer ${admin}`;
      return headers;
    }

    function getProjectId() {
      const params = new URLSearchParams(window.location.search);
      const queryId = params.get("id");
      if (queryId) return queryId;
      const parts = window.location.pathname.split("/").filter(Boolean);
      return parts[parts.length - 1];
    }

    function escapeHtml(text) {
      return String(text || "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
    }

    // KaTeX 数学公式渲染（可选增强，失败/未加载则降级显示源码）
    function renderMath(el) {
      if (!el || typeof window.renderMathInElement !== "function") return;
      try {
        window.renderMathInElement(el, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false },
          ],
          throwOnError: false,
          ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"],
        });
      } catch (e) { /* 降级：保留源码 */ }
    }
    // KaTeX 脚本异步加载完成后，补渲染一次正文
    window.addEventListener("load", () => renderMath(document.querySelector("#project-root .content")));

    function delay(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms));
    }

    const RETRY_DELAYS = [1500, 2500, 4000, 6000, 8000, 10000];
    const COLD_START_STATUSES = new Set([502, 503, 504]);

    async function fetchWithWake(url, { retries = 6, onWaking } = {}) {
      let lastError;
      for (let attempt = 0; ; attempt++) {
        try {
          const response = await fetch(url, { headers: accessHeaders() });
          const raw = await response.text();
          let data = null;
          try { data = raw ? JSON.parse(raw) : null; } catch { data = null; }
          const looksColdStart = COLD_START_STATUSES.has(response.status) && data === null;
          if (looksColdStart && attempt < retries) {
            if (onWaking) onWaking(attempt + 1);
            await delay(RETRY_DELAYS[Math.min(attempt, RETRY_DELAYS.length - 1)]);
            continue;
          }
          return { ok: response.ok, status: response.status, data };
        } catch (error) {
          lastError = error;
          if (attempt < retries) {
            if (onWaking) onWaking(attempt + 1);
            await delay(RETRY_DELAYS[Math.min(attempt, RETRY_DELAYS.length - 1)]);
            continue;
          }
          throw lastError;
        }
      }
    }

    function renderTags(tags) {
      const list = canonicalizeTags(tags);
      if (!list.length) return "";
      return `<div class="tags">${list
        .map((tag) => `<a class="tag" href="/projects?tag=${encodeURIComponent(tag)}">${escapeHtml(tag)}</a>`)
        .join("")}</div>`;
    }

    function renderRepo(project) {
      if (project.repoUrl) {
        return `<div><button type="button" class="repo-link" id="browse-source">
          <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0016 8c0-4.42-3.58-8-8-8z"></path></svg>
          浏览源码（站内只读）
        </button></div>`;
      }
      if (project.repoLocked) {
        return '<div class="repo-locked">私有仓库源码仅限授权账号查看。<a class="repo-cta" href="/welcome">查看会员权益 →</a></div>';
      }
      if (project.repoLogin) {
        return `<div class="repo-locked">请登录以确认源码访问权限。<a class="repo-cta" href="/welcome">登录后浏览 →</a></div>`;
      }
      return "";
    }

    function renderVideo(videoUrl) {
      if (!videoUrl) return "";
      const safeUrl = escapeHtml(videoUrl);
      const isDirectVideo = /\.(mp4|webm|ogg)(\?.*)?$/i.test(videoUrl);
      if (isDirectVideo) {
        return `
          <section class="video-panel">
            <h2>项目演示视频</h2>
            <video class="video-player" controls playsinline src="${safeUrl}"></video>
          </section>`;
      }
      return `
        <section class="video-panel">
          <h2>项目演示视频</h2>
          <iframe class="video-frame" src="${safeUrl}" title="项目演示视频"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowfullscreen></iframe>
        </section>`;
    }

    async function loadProject() {
      const root = document.getElementById("project-root");
      const id = getProjectId();

      try {
        const result = await fetchWithWake(`${API_BASE}/api/projects/${encodeURIComponent(id)}`, {
          onWaking: (n) => {
            root.className = "state";
            root.textContent = `服务器正在唤醒，请稍候…（第 ${n} 次重试）`;
          },
        });

        if (result.status === 401) {
          window.location.replace(projectLoginUrl());
          return;
        }
        if (!result.ok) {
          throw new Error(result.status === 404 ? "项目不存在。" : "加载项目失败。");
        }
        const project = presentProject(result.data);
        if (!project || typeof project !== "object") {
          throw new Error("服务器返回异常，请稍后重试。");
        }

        document.title = `${project.title} | Heisd.Stark`;
        const descEl = document.querySelector('meta[name="description"]');
        if (descEl && project.summary) descEl.setAttribute("content", project.summary);
        const ogTitle = document.querySelector('meta[property="og:title"]');
        if (ogTitle) ogTitle.setAttribute("content", `${project.title} | Heisd.Stark`);
        const ogDesc = document.querySelector('meta[property="og:description"]');
        if (ogDesc && project.summary) ogDesc.setAttribute("content", project.summary);
        const canonical = document.querySelector('link[rel="canonical"]');
        if (canonical) canonical.setAttribute("href", `${location.origin}/project/${encodeURIComponent(project.id)}`);

        const diagram = usesX2Diagram(project);
        const title = diagram && project.title === "智元 X2 教育人形机器人"
          ? '智元 X2 <span>教育人形机器人</span>'
          : escapeHtml(project.title);
        const heading = `
          <div class="meta project-meta">
            <span>${escapeHtml(project.date || "未设置日期")}</span>
            ${project.status === "draft" ? "" : likeButton(project)}
          </div>
          <h1>${title}</h1>
          ${renderTags(project.tags)}`;
        const cover = !diagram && project.coverImage
          ? `<img class="cover" src="${escapeHtml(project.coverImage)}" alt="${escapeHtml(project.title)}"
               referrerpolicy="no-referrer" onerror="this.style.display='none'">`
          : "";
        root.className = diagram ? "x2-detail" : "";
        root.innerHTML = `
          ${cover}
          ${renderVideo(project.videoUrl)}
          <article>
            ${diagram ? `<header class="x2-heading"><div>${heading}</div>${x2Diagram}</header>` : heading}
            ${project.summary ? `<div class="summary">${projectSummaryHtml(project)}</div>` : ""}
            ${renderRepo(project)}
            <div class="content">${project.content}</div>
          </article>
        `;
        bindLikes(root.querySelector(".project-meta"), API_BASE, accessHeaders, "project");
        buildToc();
        renderMath(root.querySelector(".content"));
        setupPager(project.id);
        currentProjectId = project.id;
        const browseBtn = document.getElementById("browse-source");
        if (browseBtn) browseBtn.addEventListener("click", () => openCodeViewer(project.id));
      } catch (error) {
        root.className = "state";
        root.textContent = error.message;
      }
    }

    // 基于公开列表（已发布、置顶优先、按日期）渲染上一篇/下一篇。
    async function setupPager(currentId) {
      let list;
      try {
        const result = await fetchWithWake(`${API_BASE}/api/projects`);
        if (!result.ok || !Array.isArray(result.data)) return;
        list = result.data;
      } catch {
        return;
      }

      const index = list.findIndex((p) => p.id === currentId);
      if (index === -1 || list.length < 2) return;

      const prev = list[index - 1] || null;
      const next = list[index + 1] || null;
      prevUrl = prev ? `/project/${encodeURIComponent(prev.id)}` : null;
      nextUrl = next ? `/project/${encodeURIComponent(next.id)}` : null;

      const cell = (proj, cls, dir) => {
        if (!proj) return `<span class="pager-empty"></span>`;
        const view = presentProject(proj);
        return `<a class="pager-link ${cls}" href="/project/${encodeURIComponent(view.id)}"><span class="dir">${dir}</span><span class="ptitle">${escapeHtml(view.title)}</span></a>`;
      };

      const nav = document.createElement("nav");
      nav.className = "pager";
      nav.innerHTML = cell(prev, "prev", "← 上一篇") + cell(next, "next", "下一篇 →");
      nav.querySelectorAll(".pager-link").forEach((link) => {
        link.addEventListener("click", (event) => {
          event.preventDefault();
          leaveTo(link.getAttribute("href"));
        });
      });

      const hint = document.createElement("p");
      hint.className = "pager-hint";
      hint.textContent = "提示：也可以用键盘 ← / → 翻页";

      const wrap = document.querySelector(".wrap");
      wrap.appendChild(nav);
      wrap.appendChild(hint);
    }

    // ---- 阅读进度条 + 目录 ----
    const progressBar = document.getElementById("progress-bar");
    const tocPanel = document.getElementById("toc-panel");
    const tocFab = document.getElementById("toc-fab");
    const tocBackdrop = document.getElementById("toc-backdrop");
    let headings = [];
    let tocLinks = [];

    function openDrawer() {
      tocFab.setAttribute("aria-expanded", "true");
      tocPanel.classList.add("open");
      tocPanel.querySelector(".toc-close")?.focus({ preventScroll: true });
      tocBackdrop.classList.add("open");
    }
    function closeDrawer() {
      tocFab.setAttribute("aria-expanded", "false");
      if (tocPanel.contains(document.activeElement)) tocFab.focus({ preventScroll: true });
      tocPanel.classList.remove("open");
      tocBackdrop.classList.remove("open");
    }
    tocFab.addEventListener("click", openDrawer);
    tocBackdrop.addEventListener("click", closeDrawer);

    function updateOnScroll() {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docH > 0 ? window.scrollY / docH : 0;
      progressBar.style.width = `${Math.max(0, Math.min(1, progress)) * 100}%`;

      if (headings.length) {
        const offset = readHeaderOffset();
        const line = offset + Math.min(168, Math.max(88, window.innerHeight * 0.28));
        const canScroll = document.documentElement.scrollHeight > window.innerHeight + 8;
        const atBottom = canScroll && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
        let activeId = headings[0].id;
        if (atBottom) {
          activeId = headings[headings.length - 1].id;
        } else {
          for (const heading of headings) {
            if (heading.getBoundingClientRect().top <= line) activeId = heading.id;
            else break;
          }
        }
        tocLinks.forEach((link) => link.classList.toggle("active", link.dataset.target === activeId));
      }
    }

    let ticking = false;
    function onScroll() {
      if (!ticking) {
        requestAnimationFrame(() => { updateOnScroll(); ticking = false; });
        ticking = true;
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    function buildToc() {
      const content = document.querySelector("#project-root .content");
      if (!content) return;
      headings = Array.from(content.querySelectorAll("h1, h2, h3")).filter((h) => !h.closest("nav.toc"));
      if (headings.length < 2) {
        updateOnScroll();
        return;
      }
      headings.forEach((heading, i) => {
        if (!heading.id) heading.id = `sec-${i}`;
      });
      tocPanel.innerHTML =
        '<button class="toc-close" type="button" aria-label="关闭目录">×</button>' +
        '<div class="toc-title">目录</div>' +
        headings
          .map(
            (heading) =>
              `<a class="toc-link${heading.tagName === "H3" ? " lvl-3" : ""}" href="#${escapeHtml(heading.id)}" data-target="${escapeHtml(heading.id)}">${escapeHtml(heading.textContent || "")}</a>`
          )
          .join("");
      tocLinks = Array.from(tocPanel.querySelectorAll(".toc-link"));
      tocPanel.classList.add("show");
      tocFab.classList.add("show");
      tocPanel.addEventListener("click", (event) => {
        if (event.target.closest(".toc-close")) {
          closeDrawer();
          return;
        }
        const link = event.target.closest("a[data-target]");
        if (!link) return;
        event.preventDefault();
        const target = document.getElementById(link.dataset.target);
        if (target) {
          const top = window.scrollY + target.getBoundingClientRect().top - readHeaderOffset() - 16;
          window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? "auto" : "smooth" });
          history.replaceState(null, "", `#${link.dataset.target}`);
        }
        closeDrawer();
      });
      updateOnScroll();
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") { closeDrawer(); cvClose(); }
      if (event.target && /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return;
      if (event.key === "ArrowLeft" && prevUrl) leaveTo(prevUrl);
      if (event.key === "ArrowRight" && nextUrl) leaveTo(nextUrl);
    });

    document.querySelector(".back").addEventListener("click", (event) => {
      event.preventDefault();
      leaveTo(event.currentTarget.getAttribute("href"));
    });

    // ---- 站内只读源码浏览 ----
    let currentProjectId = null;
    let cvEntries = [];
    let cvTreeRoot = null;
    let cvTreeLoaded = false;
    let cvActivePath = null;
    let cvLoadedPath = "";
    let cvKind = "source";
    let cvMode = "source";
    let cvRaw = "";
    let cvNotice = "";
    let cvLoading = false;
    let cvSeq = 0;
    let cvPreviewSession = null;
    const cvOverlay = document.getElementById("cv-overlay");
    const cvFilesEl = document.getElementById("cv-files");
    const cvFilterEl = document.getElementById("cv-filter");
    const cvCodeEl = document.getElementById("cv-code");
    const cvReadEl = document.getElementById("cv-read");
    const cvPreviewEl = document.getElementById("cv-preview");
    const cvModesEl = document.getElementById("cv-modes");
    const cvPathEl = document.getElementById("cv-path");
    const cvTitleEl = document.getElementById("cv-title");

    function cvStopPreview() {
      if (!cvPreviewEl) return;
      const src = cvPreviewEl.getAttribute("src");
      if (src && src !== "about:blank") cvPreviewEl.src = "about:blank";
      delete cvPreviewEl.dataset.cvSrc;
    }

    function cvClose() {
      cvOverlay.classList.remove("open");
      cvStopPreview();
    }

    // 由扁平的路径列表构建文件树
    function buildCvTree(entries) {
      const root = { name: "", path: "", type: "dir", children: {} };
      entries.forEach((entry) => {
        const parts = String(entry.path || "").split("/").filter(Boolean);
        let node = root;
        parts.forEach((part, i) => {
          const isLast = i === parts.length - 1;
          if (!node.children[part]) {
            node.children[part] = {
              name: part,
              path: parts.slice(0, i + 1).join("/"),
              type: isLast ? entry.type : "dir",
              children: {},
            };
          }
          node = node.children[part];
        });
      });
      return root;
    }

    // 文件夹在前、文件在后，各自按名称排序
    function cvSortedChildren(node) {
      return Object.values(node.children).sort((a, b) => {
        if (a.type !== b.type) return a.type === "dir" ? -1 : 1;
        return a.name.localeCompare(b.name, "zh");
      });
    }

    // 筛选时需要显示的节点路径集合（命中的文件 + 其所有上级目录）
    function cvMatchSet(filter) {
      const f = filter.toLowerCase();
      const set = new Set();
      cvEntries.forEach((entry) => {
        if (entry.type !== "file" || !entry.path.toLowerCase().includes(f)) return;
        let acc = "";
        entry.path.split("/").forEach((part) => {
          acc = acc ? `${acc}/${part}` : part;
          set.add(acc);
        });
      });
      return set;
    }

    function cvRenderNode(node, depth, opts) {
      let html = "";
      cvSortedChildren(node).forEach((child) => {
        if (opts.matchSet && !opts.matchSet.has(child.path)) return;
        const pad = depth * 14 + 10;
        const safePath = escapeHtml(child.path);
        const safeName = escapeHtml(child.name);
        if (child.type === "dir") {
          const open = opts.forceOpen || depth === 0;
          html += `<div class="cv-row cv-dir${open ? " open" : ""}" data-path="${safePath}" style="padding-left:${pad}px">`
            + `<span class="cv-twisty">▶</span><span class="cv-icon">📁</span><span class="cv-name">${safeName}</span></div>`;
          html += `<div class="cv-children${open ? " open" : ""}">${cvRenderNode(child, depth + 1, opts)}</div>`;
        } else {
          html += `<button type="button" class="cv-row cv-file" data-path="${safePath}" title="${safePath}" style="padding-left:${pad}px">`
            + `<span class="cv-twisty"></span><span class="cv-icon">📄</span><span class="cv-name">${safeName}</span></button>`;
        }
      });
      return html;
    }

    function renderCvFileList(filter) {
      if (!cvTreeRoot) return;
      const f = (filter || "").trim();
      const html = f
        ? cvRenderNode(cvTreeRoot, 0, { matchSet: cvMatchSet(f.toLowerCase()), forceOpen: true })
        : cvRenderNode(cvTreeRoot, 0, { matchSet: null, forceOpen: false });
      cvFilesEl.innerHTML = html || "<div class='cv-empty'>无匹配文件</div>";
      if (cvActivePath) {
        cvFilesEl.querySelectorAll(".cv-file").forEach((b) => {
          if (b.dataset.path === cvActivePath) b.classList.add("active");
        });
      }
    }

    // 根据文件名/扩展名推断 highlight.js 语言
    function cvLanguageFor(path) {
      const name = (path.split("/").pop() || "").toLowerCase();
      if (name === "dockerfile") return "dockerfile";
      if (name === "makefile" || name === "gnumakefile") return "makefile";
      const ext = name.includes(".") ? name.split(".").pop() : "";
      const map = {
        js: "javascript", mjs: "javascript", cjs: "javascript", jsx: "javascript",
        ts: "typescript", tsx: "typescript", py: "python", rb: "ruby", go: "go",
        rs: "rust", java: "java", kt: "kotlin", swift: "swift", scala: "scala",
        c: "c", h: "c", cpp: "cpp", cc: "cpp", cxx: "cpp", hpp: "cpp", hh: "cpp", cs: "csharp",
        php: "php", sh: "bash", bash: "bash", zsh: "bash", ps1: "powershell",
        json: "json", xml: "xml", html: "xml", htm: "xml", svg: "xml", vue: "xml",
        css: "css", scss: "scss", sass: "scss", less: "less",
        yml: "yaml", yaml: "yaml", toml: "ini", ini: "ini", cfg: "ini", conf: "ini",
        md: "markdown", markdown: "markdown", mdown: "markdown", mkd: "markdown",
        mkdn: "markdown", mdwn: "markdown", mdtext: "markdown",
        sql: "sql", lua: "lua", r: "r",
        pl: "perl", pm: "perl", diff: "diff", patch: "diff",
      };
      return map[ext] || "";
    }

    // 显示源码：highlight.js 可用则按语言高亮，加载失败/不支持时降级为纯文本
    function cvShowCode(content, path) {
      const text = content || "";
      if (!text) { cvCodeEl.textContent = "（空文件）"; cvCodeEl.scrollTop = 0; return; }
      if (window.hljs) {
        try {
          const lang = cvLanguageFor(path);
          const result = (lang && hljs.getLanguage(lang))
            ? hljs.highlight(text, { language: lang, ignoreIllegals: true })
            : hljs.highlightAuto(text);
          cvCodeEl.innerHTML = result.value;
          cvCodeEl.scrollTop = 0;
          return;
        } catch (e) { /* 降级为纯文本 */ }
      }
      cvCodeEl.textContent = text;
      cvCodeEl.scrollTop = 0;
    }

    function cvRenderSource() {
      if (cvNotice) {
        cvCodeEl.textContent = cvNotice;
        cvCodeEl.scrollTop = 0;
        return;
      }
      cvShowCode(cvRaw, cvLoadedPath);
    }

    function cvSyncChrome() {
      const rich = cvMode === "rich" && (cvKind === "markdown" || cvKind === "html");
      if (cvModesEl) cvModesEl.hidden = !(cvKind === "markdown" || cvKind === "html");
      cvCodeEl.hidden = rich;
      if (cvReadEl) cvReadEl.hidden = !(rich && cvKind === "markdown");
      if (cvPreviewEl) cvPreviewEl.hidden = !(rich && cvKind === "html");
      const richBtn = document.getElementById("cv-mode-rich");
      const sourceBtn = document.getElementById("cv-mode-source");
      if (richBtn) {
        richBtn.textContent = cvKind === "html" ? "预览" : "阅读";
        richBtn.classList.toggle("active", cvMode === "rich");
        richBtn.setAttribute("aria-pressed", cvMode === "rich" ? "true" : "false");
      }
      if (sourceBtn) {
        sourceBtn.classList.toggle("active", cvMode === "source");
        sourceBtn.setAttribute("aria-pressed", cvMode === "source" ? "true" : "false");
      }
      if (cvPreviewEl && cvPreviewEl.hidden) cvStopPreview();
    }

    function previewFileUrl(ticket, filePath) {
      const encoded = String(filePath).split("/").map((part) => encodeURIComponent(part)).join("/");
      return `${API_BASE}/api/projects/${encodeURIComponent(currentProjectId)}/repo/preview/${ticket}/${encoded}`;
    }

    async function ensurePreviewSession(force) {
      const now = Date.now();
      if (
        !force
        && cvPreviewSession
        && cvPreviewSession.projectId === currentProjectId
        && cvPreviewSession.expiresAt - now > 20000
      ) {
        return cvPreviewSession.ticket;
      }
      const res = await fetch(
        `${API_BASE}/api/projects/${encodeURIComponent(currentProjectId)}/repo/preview-session`,
        { method: "POST", headers: accessHeaders() }
      );
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        if (data.code === "LOGIN_REQUIRED") throw new Error(data.message || "登录后才能浏览这个私有仓库的源码。");
        window.location.replace(projectLoginUrl());
        throw new Error("auth");
      }
      if (!res.ok || !data.ticket) throw new Error(data.message || "preview");
      cvPreviewSession = {
        ticket: data.ticket,
        projectId: currentProjectId,
        expiresAt: Date.now() + (Number(data.expiresIn) || 600) * 1000,
      };
      return data.ticket;
    }

    async function cvHydrateReadImages(seq) {
      const images = [...cvReadEl.querySelectorAll("img[data-cv-src]")];
      if (!images.length) return;
      let ticket = "";
      try {
        ticket = await ensurePreviewSession(false);
      } catch (error) {
        if (error && error.message === "auth") return;
        return;
      }
      if (seq !== cvSeq) return;
      images.forEach((img) => {
        const path = img.getAttribute("data-cv-src");
        if (path) img.src = previewFileUrl(ticket, path);
      });
    }

    // 标识符里的下划线（charuco_detect_node）不是斜体。先占位，避免阅读渲染把它们吃掉。
    function cvMarkdownForReading(markdown) {
      return String(markdown || "").replace(/(\w)_(\w)/g, "$1\uE000$2");
    }

    function cvRestoreWordUnderscores(html) {
      return String(html || "").replace(/\uE000/g, "_");
    }

    async function cvShowRead(seq) {
      const render = window.MDHTML && typeof window.MDHTML.mdToHtml === "function"
        ? window.MDHTML.mdToHtml
        : null;
      if (!render) {
        cvMode = "source";
        cvRenderSource();
        return;
      }
      if (!cvRaw) {
        cvReadEl.innerHTML = "<p>（空文件）</p>";
        return;
      }
      const html = cvRestoreWordUnderscores(
        sanitizeMarkdownHtml(render(cvMarkdownForReading(cvRaw)), cvLoadedPath)
      );
      if (seq !== cvSeq) return;
      cvReadEl.innerHTML = html || "<p>（空文件）</p>";
      if (window.hljs) {
        cvReadEl.querySelectorAll("pre code").forEach((block) => {
          try { window.hljs.highlightElement(block); } catch { /* 保持纯文本 */ }
        });
      }
      renderMath(cvReadEl);
      await cvHydrateReadImages(seq);
    }

    async function cvShowPreview(seq) {
      try {
        const ticket = await ensurePreviewSession(false);
        if (seq !== cvSeq) return;
        const url = previewFileUrl(ticket, cvLoadedPath);
        if (cvPreviewEl.dataset.cvSrc !== url) {
          cvPreviewEl.dataset.cvSrc = url;
          cvPreviewEl.src = url;
        }
      } catch (error) {
        if (seq !== cvSeq) return;
        if (error && error.message === "auth") return;
        if (!cvRaw) cvNotice = cvNotice || "预览暂时打不开，可切换到源码查看。";
        cvMode = "source";
        cvRenderSource();
      }
    }

    function cvMarkActive(path) {
      cvActivePath = path;
      cvFilesEl.querySelectorAll(".cv-file").forEach((button) => {
        button.classList.toggle("active", button.dataset.path === path);
      });
    }

    function cvRejectLoggedOut(status, data) {
      if (status !== 401) return false;
      if (data && data.code === "LOGIN_REQUIRED") {
        cvNotice = data.message || "登录后才能浏览这个私有仓库的源码。";
        cvKind = "source";
        cvMode = "source";
        cvRenderSource();
        cvSyncChrome();
        return true;
      }
      window.location.replace(projectLoginUrl());
      return true;
    }

    async function cvLoadFile(path) {
      const seq = ++cvSeq;
      cvLoading = true;
      cvMarkActive(path);
      cvLoadedPath = path;
      cvPathEl.textContent = path;
      cvRaw = "";
      cvNotice = "";
      cvKind = "source";
      cvMode = "source";
      cvCodeEl.hidden = false;
      cvCodeEl.textContent = "加载中…";
      cvSyncChrome();
      try {
        const res = await fetch(
          `${API_BASE}/api/projects/${encodeURIComponent(currentProjectId)}/repo/file?path=${encodeURIComponent(path)}`,
          { headers: accessHeaders() }
        );
        const data = await res.json().catch(() => ({}));
        if (seq !== cvSeq) return;
        if (cvRejectLoggedOut(res.status, data)) return;
        if (!res.ok) {
          cvNotice = data.message || "读取失败";
          cvRenderSource();
          cvSyncChrome();
          return;
        }
        if (data.binary) {
          cvNotice = "（二进制文件，无法预览）";
          cvRenderSource();
          cvSyncChrome();
          return;
        }
        const kind = viewKindForPath(path);
        if (data.tooLarge && kind !== "html") {
          cvNotice = `（文件过大，约 ${Math.round((data.size || 0) / 1024)} KB，未显示）`;
          cvRenderSource();
          cvSyncChrome();
          return;
        }
        cvKind = kind;
        cvRaw = data.content || "";
        cvMode = kind === "source" ? "source" : "rich";
        if (data.tooLarge && kind === "html") {
          cvNotice = `（文件过大，约 ${Math.round((data.size || 0) / 1024)} KB，源码未载入）`;
          cvRaw = "";
          cvMode = "rich";
        }
        if (cvMode === "source") cvRenderSource();
        else if (kind === "markdown") await cvShowRead(seq);
        else if (kind === "html") await cvShowPreview(seq);
        if (seq !== cvSeq) return;
        cvSyncChrome();
      } catch {
        if (seq !== cvSeq) return;
        cvNotice = "网络异常，请稍后再试。";
        cvKind = "source";
        cvMode = "source";
        cvRenderSource();
        cvSyncChrome();
      } finally {
        if (seq === cvSeq) cvLoading = false;
      }
    }

    async function openCodeViewer(id) {
      cvOverlay.classList.add("open");
      if (cvTreeLoaded) {
        if (cvKind === "html" && cvMode === "rich" && cvLoadedPath && !cvLoading) {
          await cvShowPreview(cvSeq);
          cvSyncChrome();
        }
        return;
      }
      cvFilesEl.innerHTML = "<div class='cv-loading'>正在加载文件树…</div>";
      try {
        const res = await fetch(`${API_BASE}/api/projects/${encodeURIComponent(id)}/repo/tree`, { headers: accessHeaders() });
        const data = await res.json().catch(() => ({}));
        if (res.status === 401 && data.code === "LOGIN_REQUIRED") {
          cvFilesEl.innerHTML = `<div class='cv-loading'>${escapeHtml(data.message || "登录后才能浏览这个私有仓库的源码。")} <a href="/welcome">去登录</a></div>`;
          return;
        }
        if (res.status === 401) { window.location.replace(projectLoginUrl()); return; }
        if (!res.ok) { cvFilesEl.innerHTML = `<div class='cv-loading'>${escapeHtml(data.message || "加载失败")}</div>`; return; }
        cvTitleEl.textContent = data.repo || "源码浏览";
        cvEntries = (data.entries || []).filter((e) => e && e.path);
        cvTreeRoot = buildCvTree(cvEntries);
        cvTreeLoaded = true;
        renderCvFileList("");
      } catch {
        cvFilesEl.innerHTML = "<div class='cv-loading'>网络异常，请稍后再试。</div>";
      }
    }

    cvFilterEl.addEventListener("input", () => renderCvFileList(cvFilterEl.value.trim()));
    cvFilesEl.addEventListener("click", (event) => {
      const dirRow = event.target.closest(".cv-dir");
      if (dirRow && cvFilesEl.contains(dirRow)) {
        dirRow.classList.toggle("open");
        const kids = dirRow.nextElementSibling;
        if (kids && kids.classList.contains("cv-children")) kids.classList.toggle("open");
        return;
      }
      const btn = event.target.closest(".cv-file");
      if (!btn) return;
      cvLoadFile(btn.dataset.path);
    });
    if (cvModesEl) {
      cvModesEl.addEventListener("click", async (event) => {
        const button = event.target.closest("[data-cv-mode]");
        if (!button || cvLoading || !cvLoadedPath) return;
        const next = button.dataset.cvMode === "rich" ? "rich" : "source";
        if (next === cvMode || (next === "rich" && cvKind === "source")) return;
        cvMode = next;
        const seq = cvSeq;
        if (cvMode === "source") cvRenderSource();
        else if (cvKind === "markdown") await cvShowRead(seq);
        else if (cvKind === "html") await cvShowPreview(seq);
        if (seq !== cvSeq) return;
        cvSyncChrome();
      });
    }
    if (cvReadEl) {
      cvReadEl.addEventListener("click", (event) => {
        const link = event.target.closest("a[data-cv-path]");
        if (!link || !cvReadEl.contains(link)) return;
        event.preventDefault();
        const path = link.getAttribute("data-cv-path");
        if (path) cvLoadFile(path);
      });
    }
    document.getElementById("cv-close").addEventListener("click", cvClose);
    cvOverlay.addEventListener("click", (event) => { if (event.target === cvOverlay) cvClose(); });

    loadProject();
  } finally {
    if (patched) {
      delete document.addEventListener;
      delete window.addEventListener;
    }
  }
  return () => {
    for (const stop of stops) {
      try { stop(); } catch { /* listener already gone */ }
    }
  };
}
