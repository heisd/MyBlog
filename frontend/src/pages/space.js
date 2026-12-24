import { getApiBase } from "../lib/api-base.js";
import { likeButton, bindLikes, updateLikeButtons } from "../lib/like-button.js";
export function startPage(onVisitor) {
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
    const API_BASE = getApiBase();
    const VISITOR_KEY = "visitorAccessToken";
    const ADMIN_KEY = "adminToken";

    let me = null;
    let editingId = null; // null = 新建，否则编辑该文章

    function token(k) { return localStorage.getItem(k); }
    function accessHeaders(extra) {
      const h = Object.assign({}, extra || {});
      const v = token(VISITOR_KEY); if (v) h["X-Access-Token"] = v;
      const a = token(ADMIN_KEY); if (a) h["Authorization"] = "Bearer " + a;
      return h;
    }
    function escapeHtml(t) {
      return String(t ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
    }
    function fmtDate(v) {
      if (!v) return ""; const d = new Date(v); if (isNaN(d.getTime())) return "";
      const p = (n) => String(n).padStart(2,"0");
      return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
    }
    function setMsg(el, text, type) { el.textContent = text || ""; el.className = "msg" + (type ? " " + type : ""); }
    const USERNAME_RE = /^[一-龥A-Za-z0-9_-]{2,20}$/;

    // ---- 头像 / 个人资料 ----
    let profile = { avatar: null, bio: "" };
    let editAvatar = null;
    function initialChar(name) { const t = String(name || "").trim(); return t ? t[0].toUpperCase() : "?"; }
    // 通用头像占位符（中性人像，主题配色），头像缺失或加载失败时使用。
    const AVATAR_PH = "data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Crect%20width=%2264%22%20height=%2264%22%20fill=%22%23efe0cd%22/%3E%3Ccircle%20cx=%2232%22%20cy=%2225%22%20r=%2212%22%20fill=%22%23b88c5a%22/%3E%3Cpath%20d=%22M12%2058c0-12%2010-19%2020-19s20%207%2020%2019%22%20fill=%22%23b88c5a%22/%3E%3C/svg%3E";
    function imgFallback(el) { el.onerror = null; el.src = AVATAR_PH; }
    function avatarHtml(name, url) {
      return `<img class="avatar" src="${escapeHtml(url || AVATAR_PH)}" alt="${escapeHtml(name || "")}" onerror="imgFallback(this)">`;
    }
    function profileMsg() { return document.getElementById("profile-msg"); }
    function renderProfile() {
      document.getElementById("profile-avatar").innerHTML = avatarHtml(me && me.username, profile.avatar);
      document.getElementById("profile-name").textContent = ((me && (me.username || me.email)) || "我") + (me?.isAdmin ? "（站长）" : "");
      document.getElementById("profile-bio").textContent = profile.bio || "添加一句介绍，让大家认识你。";
    }
    function setAvatarPreview(url) {
      document.getElementById("avatar-preview").innerHTML = avatarHtml(me && me.username, url);
    }
    async function loadProfile() {
      try {
        const r = await api("/api/access/profile", { headers: accessHeaders() });
        if (r.ok && r.data) {
          profile.avatar = r.data.avatar || null;
          profile.bio = r.data.bio || "";
          if (r.data.username && me && !me.username) me.username = r.data.username;
        }
      } catch {}
      renderProfile();
    }
    function openProfileEdit() {
      editAvatar = profile.avatar;
      setAvatarPreview(editAvatar);
      document.getElementById("bio-input").value = profile.bio || "";
      setMsg(profileMsg(), "");
      document.getElementById("profile-edit").hidden = false;
    }
    function closeProfileEdit() { document.getElementById("profile-edit").hidden = true; }
    // 选图后在浏览器内压缩为 96px 方形头像（data URL），避免大图入库。
    function handleAvatarFile(file) {
      if (!file) return;
      if (!/^image\//.test(file.type)) { setMsg(profileMsg(), "请选择图片文件。", "error"); return; }
      const reader = new FileReader();
      reader.onload = function () {
        const img = new Image();
        img.onload = function () {
          const size = 96, canvas = document.createElement("canvas");
          canvas.width = size; canvas.height = size;
          const ctx = canvas.getContext("2d");
          const s = Math.min(img.width, img.height), sx = (img.width - s) / 2, sy = (img.height - s) / 2;
          ctx.drawImage(img, sx, sy, s, s, 0, 0, size, size);
          let url = canvas.toDataURL("image/jpeg", 0.85);
          if (url.length > 200000) url = canvas.toDataURL("image/jpeg", 0.6);
          editAvatar = url; setAvatarPreview(url); setMsg(profileMsg(), "");
        };
        img.onerror = function () { setMsg(profileMsg(), "图片读取失败，请换一张。", "error"); };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    }
    async function saveProfile() {
      const bio = document.getElementById("bio-input").value.trim();
      const btn = document.getElementById("save-profile");
      btn.disabled = true; setMsg(profileMsg(), "正在保存…");
      try {
        const r = await api("/api/access/profile", { method: "POST", headers: accessHeaders({ "Content-Type": "application/json" }), body: JSON.stringify({ avatar: editAvatar, bio }) });
        if (r.status === 401) { window.location.href = "/welcome"; return; }
        if (!r.ok) { setMsg(profileMsg(), (r.data && r.data.message) || "保存失败。", "error"); btn.disabled = false; return; }
        profile.avatar = r.data.avatar || null; profile.bio = r.data.bio || "";
        // 同步导航栏头像缓存（其它页面再访问时即更新）。
        if (profile.avatar) localStorage.setItem("cachedAvatar", profile.avatar); else localStorage.removeItem("cachedAvatar");
        setMsg(profileMsg(), "已保存 ✓", "success"); btn.disabled = false;
        renderProfile(); closeProfileEdit();
      } catch { setMsg(profileMsg(), "网络异常，请稍后再试。", "error"); btn.disabled = false; }
    }

    // 安全 Markdown 渲染：先整体转义，再仅引入受控标签；链接限定 http(s)。
    function mdToSafeHtml(src) {
      const esc = (s) => String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
      function inline(s) {
        s = s.replace(/`([^`]+)`/g, (_, c) => "<code>" + c + "</code>");
        s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
        s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
        s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, t, u) => '<a href="' + u + '" target="_blank" rel="noopener noreferrer">' + t + "</a>");
        return s;
      }
      const lines = String(src || "").replace(/\r\n/g, "\n").split("\n");
      const out = []; let i = 0;
      const isBlock = (l) => /^```/.test(l) || /^#{1,3}\s/.test(l) || /^>\s?/.test(l) || /^\s*[-*]\s+/.test(l) || /^\s*\d+\.\s+/.test(l) || /^(---|\*\*\*)\s*$/.test(l);
      while (i < lines.length) {
        const line = lines[i];
        if (/^```/.test(line)) { const buf = []; i++; while (i < lines.length && !/^```/.test(lines[i])) { buf.push(esc(lines[i])); i++; } i++; out.push("<pre><code>" + buf.join("\n") + "</code></pre>"); continue; }
        const h = line.match(/^(#{1,3})\s+(.*)$/);
        if (h) { const lv = h[1].length; out.push("<h" + lv + ">" + inline(esc(h[2])) + "</h" + lv + ">"); i++; continue; }
        if (/^>\s?/.test(line)) { const buf = []; while (i < lines.length && /^>\s?/.test(lines[i])) { buf.push(inline(esc(lines[i].replace(/^>\s?/, "")))); i++; } out.push("<blockquote>" + buf.join("<br>") + "</blockquote>"); continue; }
        if (/^\s*[-*]\s+/.test(line)) { const buf = []; while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) { buf.push("<li>" + inline(esc(lines[i].replace(/^\s*[-*]\s+/, ""))) + "</li>"); i++; } out.push("<ul>" + buf.join("") + "</ul>"); continue; }
        if (/^\s*\d+\.\s+/.test(line)) { const buf = []; while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) { buf.push("<li>" + inline(esc(lines[i].replace(/^\s*\d+\.\s+/, ""))) + "</li>"); i++; } out.push("<ol>" + buf.join("") + "</ol>"); continue; }
        if (/^(---|\*\*\*)\s*$/.test(line)) { out.push("<hr>"); i++; continue; }
        if (/^\s*$/.test(line)) { i++; continue; }
        const buf = [];
        while (i < lines.length && !/^\s*$/.test(lines[i]) && !isBlock(lines[i])) { buf.push(inline(esc(lines[i]))); i++; }
        out.push("<p>" + buf.join("<br>") + "</p>");
      }
      return out.join("\n");
    }

    const RETRY = [1500,2500,4000,6000,8000,10000];
    const COLD = new Set([502,503,504]);
    const delay = (ms) => new Promise((r) => setTimeout(r, ms));
    async function api(path, options = {}, { retries = 6, onWaking } = {}) {
      let last;
      for (let a = 0; ; a++) {
        try {
          const res = await fetch(API_BASE + path, options);
          const raw = await res.text(); let data = null;
          try { data = raw ? JSON.parse(raw) : null; } catch { data = null; }
          if (COLD.has(res.status) && data === null && a < retries) { if (onWaking) onWaking(a+1); await delay(RETRY[Math.min(a,RETRY.length-1)]); continue; }
          return { ok: res.ok, status: res.status, data };
        } catch (e) { last = e; if (a < retries) { if (onWaking) onWaking(a+1); await delay(RETRY[Math.min(a,RETRY.length-1)]); continue; } throw last; }
      }
    }

    async function loadSession() {
      const v = token(VISITOR_KEY), a = token(ADMIN_KEY);
      try {
        if (v) { const r = await api("/api/access/verify", { headers: accessHeaders() });
          if (r.ok && r.data && r.data.authenticated) { me = { email: r.data.email, username: r.data.username || null, isAdmin: false }; return true; }
          localStorage.removeItem(VISITOR_KEY); }
        if (a) { const r = await api("/api/auth/verify", { headers: accessHeaders() });
          if (r.ok && r.data && r.data.authenticated) { me = { email: null, username: r.data.username || "管理员", isAdmin: true }; return true; }
          localStorage.removeItem(ADMIN_KEY); }
      } catch {}
      return false;
    }
    function showUsernameGate(show) {
      document.getElementById("username-gate").hidden = !show;
      document.getElementById("new-btn").hidden = show || !me;
    }
    async function submitUsername() {
      const input = document.getElementById("set-username"), msg = document.getElementById("set-username-msg"), btn = document.getElementById("set-username-btn");
      const u = input.value.trim();
      if (!USERNAME_RE.test(u)) { setMsg(msg, "用户名需为 2~20 位的中文、字母、数字、下划线或连字符。", "error"); return; }
      btn.disabled = true; setMsg(msg, "正在保存…");
      try {
        const r = await api("/api/access/username", { method: "POST", headers: accessHeaders({ "Content-Type": "application/json" }), body: JSON.stringify({ username: u }) });
        if (!r.ok) { setMsg(msg, (r.data && r.data.message) || "保存失败。", "error"); btn.disabled = false; return; }
        me.username = r.data.username; localStorage.setItem("cachedUsername", r.data.username);
        setMsg(msg, "已保存 ✓", "success"); renderProfile(); showUsernameGate(false);
        onVisitor?.(followRequest, loadFeed);
      } catch { setMsg(msg, "网络异常，请稍后再试。", "error"); btn.disabled = false; }
    }

    // ---- 写作器 ----
    const titleEl = () => document.getElementById("post-title");
    const contentEl = () => document.getElementById("post-content");
    const previewEl = () => document.getElementById("preview");
    function renderPreview() {
      const html = mdToSafeHtml(contentEl().value);
      previewEl().innerHTML = html || '<span class="md-empty">预览会显示在这里…</span>';
    }
    function openEditor(mode, data) {
      editingId = (data && data.id) || null;
      document.getElementById("editor-title").textContent = editingId ? "编辑文章" : "写新文章";
      titleEl().value = (data && data.title) || "";
      contentEl().value = (data && data.content) || "";
      setMsg(document.getElementById("editor-msg"), "");
      renderPreview();
      document.getElementById("editor-panel").hidden = false;
      document.getElementById("editor-panel").scrollIntoView({ behavior: "smooth", block: "start" });
      titleEl().focus();
    }
    function closeEditor() { document.getElementById("editor-panel").hidden = true; editingId = null; }

    // 工具栏：在选区/光标处插入 Markdown
    function applyMd(kind) {
      const ta = contentEl();
      const s = ta.selectionStart, e = ta.selectionEnd, val = ta.value, sel = val.slice(s, e);
      let before = "", after = "", text = sel, linePrefix = null;
      if (kind === "bold") { before = "**"; after = "**"; text = sel || "加粗文字"; }
      else if (kind === "italic") { before = "*"; after = "*"; text = sel || "斜体"; }
      else if (kind === "code") { before = "`"; after = "`"; text = sel || "代码"; }
      else if (kind === "link") { const url = prompt("链接地址（http/https）：", "https://"); if (!url) return; before = "["; after = "](" + url + ")"; text = sel || "链接文字"; }
      else if (kind === "h2") linePrefix = "## ";
      else if (kind === "quote") linePrefix = "> ";
      else if (kind === "ul") linePrefix = "- ";
      else if (kind === "ol") linePrefix = "1. ";
      let insert, newPos;
      if (linePrefix) {
        const lineStart = val.lastIndexOf("\n", s - 1) + 1;
        insert = val.slice(0, lineStart) + linePrefix + val.slice(lineStart);
        ta.value = insert; newPos = e + linePrefix.length;
      } else {
        insert = val.slice(0, s) + before + text + after + val.slice(e);
        ta.value = insert; newPos = s + before.length + text.length + after.length;
      }
      ta.focus(); ta.setSelectionRange(newPos, newPos); renderPreview();
    }

    async function savePost(status) {
      const title = titleEl().value.trim(), content = contentEl().value.trim(), msg = document.getElementById("editor-msg");
      if (!title) { setMsg(msg, "请填写标题。", "error"); return; }
      if (!content) { setMsg(msg, "请填写正文。", "error"); return; }
      const draftBtn = document.getElementById("save-draft"), pubBtn = document.getElementById("publish");
      draftBtn.disabled = pubBtn.disabled = true;
      setMsg(msg, status === "draft" ? "正在保存草稿…" : "正在发布…");
      const body = JSON.stringify({ title, content, status });
      try {
        const r = editingId
          ? await api("/api/forum/posts/" + encodeURIComponent(editingId), { method: "PUT", headers: accessHeaders({ "Content-Type": "application/json" }), body })
          : await api("/api/forum/posts", { method: "POST", headers: accessHeaders({ "Content-Type": "application/json" }), body });
        if (r.status === 401) { window.location.href = "/welcome"; return; }
        if (r.status === 403 && r.data && r.data.code === "USERNAME_REQUIRED") { setMsg(msg, "请先设置用户名。", "error"); showUsernameGate(true); draftBtn.disabled = pubBtn.disabled = false; return; }
        if (!r.ok) { setMsg(msg, (r.data && r.data.message) || "保存失败。", "error"); draftBtn.disabled = pubBtn.disabled = false; return; }
        setMsg(msg, status === "draft" ? "已保存到我的空间 ✓" : "已发布到论坛 ✓", "success");
        draftBtn.disabled = pubBtn.disabled = false;
        closeEditor();
        await loadMine();
      } catch { setMsg(msg, "网络异常，请稍后再试。", "error"); draftBtn.disabled = pubBtn.disabled = false; }
    }

    // ---- 我的文章列表 ----
    function cardHtml(p) {
      const badge = p.status === "published" ? '<span class="badge pub">● 已发布</span>' : '<span class="badge draft">● 草稿</span>';
      const stats = p.status === "published" ? `<span>💬 ${p.replyCount || 0}</span>${likeButton(p)}` : "";
      const toggleLabel = p.status === "published" ? "转为草稿" : "发布到论坛";
      return `
        <article class="post-card" data-id="${escapeHtml(p.id)}">
          <h3>${escapeHtml(p.title)}</h3>
          <div class="post-meta">${badge}<span>${escapeHtml(fmtDate(p.updatedAt || p.createdAt))}</span>${stats}</div>
          <p class="post-excerpt">${escapeHtml(p.excerpt || "")}</p>
          <div class="card-actions">
            <button type="button" class="button button-secondary" data-act="edit">编辑</button>
            <button type="button" class="button button-ghost" data-act="toggle">${toggleLabel}</button>
            ${p.status === "published" ? '<a class="button button-ghost" href="/forum?post=' + encodeURIComponent(p.id) + '">在论坛查看</a>' : ""}
            <button type="button" class="button button-ghost button-danger" data-act="delete">删除</button>
          </div>
        </article>`;
    }
    let myPosts = [];
    async function loadMine() {
      loadForumLiked();
      const wrap = document.getElementById("posts");
      wrap.innerHTML = `<div class="loading">正在加载…</div>`;
      try {
        const r = await api("/api/forum/mine", { headers: accessHeaders() }, {
          onWaking: (n) => { wrap.innerHTML = `<div class="loading">服务器正在唤醒，请稍候…（第 ${n} 次重试）</div>`; },
        });
        if (r.status === 401) { window.location.href = "/welcome"; return; }
        if (!r.ok) throw new Error((r.data && r.data.message) || "加载失败。");
        if (r.data && r.data.needsMigration) { wrap.innerHTML = `<div class="error">论坛功能尚未初始化，请联系管理员在 Supabase 执行 forum 迁移。</div>`; return; }
        myPosts = (r.data && r.data.posts) || [];
        document.getElementById("post-count").textContent = myPosts.length;
        if (!myPosts.length) {
          wrap.innerHTML = `<div class="empty">
            <svg viewBox="0 0 72 64" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
              <circle cx="36" cy="32" r="30" fill="currentColor" stroke="none" opacity=".08"/>
              <path d="M20 12h32v40H20zM26 12v40M32 23h13M32 30h8M44 41l14-14 4 4-14 14-6 2z"/>
            </svg>
            <strong>还没有文章</strong>
            <span>写下第一个想法，随时保存为草稿。</span>
          </div>`;
          return;
        }
        wrap.innerHTML = myPosts.map(cardHtml).join("");
      } catch (e) { wrap.innerHTML = `<div class="error">${escapeHtml(e.message)}</div>`; }
    }

    async function editPost(id) {
      const r = await api("/api/forum/mine/" + encodeURIComponent(id), { headers: accessHeaders() });
      if (r.status === 401) { window.location.href = "/welcome"; return; }
      if (!r.ok) { alert((r.data && r.data.message) || "加载失败。"); return; }
      openEditor("edit", r.data);
    }
    async function togglePublish(p) {
      const next = p.status === "published" ? "draft" : "published";
      // 取回原文后改状态保存（标题/正文不变）。
      const r = await api("/api/forum/mine/" + encodeURIComponent(p.id), { headers: accessHeaders() });
      if (!r.ok) { alert((r.data && r.data.message) || "操作失败。"); return; }
      const u = await api("/api/forum/posts/" + encodeURIComponent(p.id), {
        method: "PUT", headers: accessHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({ title: r.data.title, content: r.data.content, status: next }),
      });
      if (!u.ok) { alert((u.data && u.data.message) || "操作失败。"); return; }
      await loadMine();
    }
    async function deletePost(id) {
      if (!confirm("确定删除这篇文章吗？此操作不可恢复。")) return;
      const r = await api("/api/forum/posts/" + encodeURIComponent(id), { method: "DELETE", headers: accessHeaders() });
      if (!r.ok) { alert((r.data && r.data.message) || "删除失败。"); return; }
      await loadMine();
    }

    // ---- 关注动态 ----
    let feedAuthors = {};
    function feedCardHtml(p) {
      const av = (feedAuthors[p.authorUsername] || {}).avatar;
      return `
        <article class="post-card" data-id="${escapeHtml(p.id)}">
          <h3>${escapeHtml(p.title)}</h3>
          <div class="post-meta">
            <a class="author-link" href="/u/${encodeURIComponent(p.authorUsername || "")}">${avatarHtml(p.authorUsername, av)}<b>${escapeHtml(p.authorUsername || "")}</b></a>
            <span>${escapeHtml(fmtDate(p.createdAt))}</span>
            <span>💬 ${p.replyCount || 0}</span>
            ${likeButton(p)}
          </div>
          <p class="post-excerpt">${escapeHtml(p.excerpt || "")}</p>
        </article>`;
    }
    let feedVersion = 0;
    async function loadFeed() {
      const version = ++feedVersion;
      const wrap = document.getElementById("feed");
      wrap.innerHTML = `<div class="loading">正在加载关注动态…</div>`;
      try {
        const r = await api("/api/feed", { headers: accessHeaders() });
        if (version !== feedVersion) return;
        if (r.status === 401) { window.location.href = "/welcome"; return; }
        if (!r.ok) throw new Error((r.data && r.data.message) || "加载失败。");
        if (r.data && r.data.needsMigration) { wrap.innerHTML = `<div class="empty">关注功能尚未初始化。</div>`; return; }
        feedAuthors = (r.data && r.data.authors) || {};
        const posts = (r.data && r.data.posts) || [];
        if (!posts.length) {
          wrap.innerHTML = `<div class="empty">
            <svg viewBox="0 0 72 64" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
              <circle cx="36" cy="32" r="30" fill="currentColor" stroke="none" opacity=".08"/>
              <circle cx="36" cy="32" r="18"/><ellipse cx="36" cy="32" rx="31" ry="8" transform="rotate(-25 36 32)"/><path d="M56 6v10M51 11h10M12 42v8M8 46h8"/>
            </svg>
            <strong>还没有关注动态</strong>
            <span>关注作者后，新文章会出现在这里。</span>
          </div>`;
          return;
        }
        wrap.innerHTML = posts.map(feedCardHtml).join("");
      } catch (e) { wrap.innerHTML = `<div class="error">${escapeHtml(e.message)}</div>`; }
    }

    // ---- 事件 ----
    document.getElementById("set-username-btn").addEventListener("click", submitUsername);
    document.getElementById("edit-profile-btn").addEventListener("click", openProfileEdit);
    document.getElementById("cancel-profile").addEventListener("click", closeProfileEdit);
    document.getElementById("save-profile").addEventListener("click", saveProfile);
    document.getElementById("avatar-remove").addEventListener("click", () => { editAvatar = null; setAvatarPreview(null); });
    document.getElementById("avatar-file").addEventListener("change", (e) => { handleAvatarFile(e.target.files && e.target.files[0]); e.target.value = ""; });
    document.getElementById("new-btn").addEventListener("click", () => openEditor("new", null));
    document.getElementById("cancel-edit").addEventListener("click", closeEditor);
    document.getElementById("save-draft").addEventListener("click", () => savePost("draft"));
    document.getElementById("publish").addEventListener("click", () => savePost("published"));
    document.getElementById("post-content").addEventListener("input", renderPreview);
    document.getElementById("md-toolbar").addEventListener("click", (e) => {
      const b = e.target.closest("button[data-md]"); if (b) applyMd(b.getAttribute("data-md"));
    });
    const switches = document.querySelectorAll(".history-switch button");
    for (const tab of switches) {
      tab.addEventListener("click", () => {
        for (const other of switches) {
          other.setAttribute("aria-pressed", String(tab === other));
          document.getElementById(other.getAttribute("aria-controls")).hidden = tab !== other;
        }
      });
    }

    function syncPost(id, data) {
      for (const area of ["posts", "feed"]) {
        updateLikeButtons(document.getElementById(area), encodeURIComponent(id), data);
      }
    }

    function historyList(type) {
      const projects = type === "projects";
      const list = document.getElementById("liked-" + type);
      const count = document.querySelector('[aria-controls="liked-' + type + '"] b');
      let items = [], revision = 0;
      function render() {
        count.textContent = items.length;
        list.innerHTML = items.map(item => {
          const url = (projects ? "/project/" : "/forum?post=") + encodeURIComponent(item.id);
          const meta = [item.author, fmtDate(item.likedAt)].filter(Boolean).join(" · ");
          return `<div class="history-row">
            <a href="${url}"><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(meta)}</small></a>
            ${likeButton({ id: item.id, liked: true }, true)}
          </div>`;
        }).join("") || (projects
          ? '<p>还没有赞过项目。 <a href="/projects">浏览项目 ↗</a></p>'
          : '<p>还没有赞过帖子。 <a href="/forum">逛逛论坛 ↗</a></p>');
      }
      async function load() {
        const request = ++revision;
        try {
          const r = await api("/api/likes/" + type, { headers: accessHeaders() }, { retries: 0 });
          if (request !== revision) return;
          if (!r.ok || !Array.isArray(r.data?.items)) throw new Error();
          items = r.data.items;
          render();
        } catch {
          if (request !== revision) return;
          count.textContent = "—";
          list.innerHTML = '<p>暂时无法加载点赞记录。 <button type="button" data-retry>重试</button></p>';
          list.querySelector("[data-retry]").onclick = load;
        }
      }
      bindLikes(list, API_BASE, accessHeaders, projects ? "project" : "post", (id, data) => {
        if (!projects) syncPost(id, data);
        if (data.liked) return load();
        revision++;
        items = items.filter(item => String(item.id) !== id);
        render();
      });
      return load;
    }
    const loadProjectsLiked = historyList("projects");
    const loadForumLiked = historyList("forum");
    for (const area of ["posts", "feed"]) {
      bindLikes(document.getElementById(area), API_BASE, accessHeaders, "post", (id, data) => {
        syncPost(id, data);
        loadForumLiked();
      });
    }
    window.addEventListener("pageshow", event => {
      if (event.persisted) window.location.reload();
    });
    document.getElementById("posts").addEventListener("click", (e) => {
      const card = e.target.closest(".post-card"); if (!card) return;
      const id = card.dataset.id; const p = myPosts.find((x) => x.id === id); if (!p) return;
      const act = e.target.closest("[data-act]"); if (!act) return;
      const a = act.getAttribute("data-act");
      if (a === "edit") editPost(id);
      else if (a === "toggle") togglePublish(p);
      else if (a === "delete") deletePost(id);
    });
    document.getElementById("feed").addEventListener("click", (e) => {
      if (e.target.closest("a.author-link")) return; // 点作者 → 跳主页
      const card = e.target.closest(".post-card");
      if (card) window.location.href = "/forum?post=" + encodeURIComponent(card.dataset.id);
    });

    async function followRequest(path, body) {
      const options = body ? {
        method: "POST", headers: accessHeaders({ "Content-Type": "application/json" }), body: JSON.stringify(body),
      } : { headers: accessHeaders() };
      const r = await api(path, options, { retries: 0 }).catch(() => null);
      if (r?.status === 401) window.location.href = "/welcome";
      if (!r?.ok) throw new Error(r?.data?.message || "暂时无法更新关注列表，请稍后重试。");
      return r.data;
    }

    (async function init() {
      const ok = await loadSession();
      document.getElementById("checking").hidden = true;
      if (!ok) {
        // 未登录：只显示登录门禁，不渲染任何写作界面。
        document.getElementById("auth-gate").hidden = false;
        return;
      }
      document.getElementById("space-main").hidden = false;
      renderProfile();
      showUsernameGate(!me.username);
      if (!me.isAdmin) onVisitor?.(followRequest, loadFeed);
      await Promise.all([loadProjectsLiked(), loadProfile(), loadMine(), loadFeed()]);
    })();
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
