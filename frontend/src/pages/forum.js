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
    const API_BASE = "https://myblogbackend-njns.onrender.com";
    const VISITOR_KEY = "visitorAccessToken";
    const ADMIN_KEY = "adminToken";

    let me = null;          // { email, username, isAdmin }
    let currentPostId = null;
    let authorsMap = {};    // username -> { avatar, bio }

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

    function token(key) { return localStorage.getItem(key); }
    function accessHeaders(extra) {
      const headers = Object.assign({}, extra || {});
      const v = token(VISITOR_KEY); if (v) headers["X-Access-Token"] = v;
      const a = token(ADMIN_KEY); if (a) headers["Authorization"] = "Bearer " + a;
      return headers;
    }

    function escapeHtml(text) {
      return String(text ?? "")
        .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
    }
    function fmtDate(value) {
      if (!value) return "";
      const d = new Date(value);
      if (isNaN(d.getTime())) return "";
      const pad = (n) => String(n).padStart(2, "0");
      return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }
    function setMsg(el, text, type = "") {
      el.textContent = text || "";
      el.className = "msg" + (type ? " " + type : "");
    }
    function initialChar(name) { const t = String(name || "").trim(); return t ? t[0].toUpperCase() : "?"; }
    // 通用头像占位符（中性人像，主题配色），头像缺失或加载失败时使用。
    const AVATAR_PH = "data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Crect%20width=%2264%22%20height=%2264%22%20fill=%22%23efe0cd%22/%3E%3Ccircle%20cx=%2232%22%20cy=%2225%22%20r=%2212%22%20fill=%22%23b88c5a%22/%3E%3Cpath%20d=%22M12%2058c0-12%2010-19%2020-19s20%207%2020%2019%22%20fill=%22%23b88c5a%22/%3E%3C/svg%3E";
    function imgFallback(el) { el.onerror = null; el.src = AVATAR_PH; }
    function avatarHtml(username) {
      const info = authorsMap[username];
      const url = info && info.avatar;
      const src = url || AVATAR_PH;
      return `<img class="avatar" src="${escapeHtml(src)}" alt="${escapeHtml(username || "")}" onerror="imgFallback(this)">`;
    }
    function profileHref(username) { return "/u/" + encodeURIComponent(username || ""); }
    function petTitle(lv) {
      if (lv >= 50) return "传奇训练师"; if (lv >= 20) return "宠物大师"; if (lv >= 10) return "资深训练师"; if (lv >= 5) return "训练师"; return "见习训练师";
    }
    function petBadge(username) {
      const info = authorsMap[username];
      const lv = info && info.petLevel;
      if (!lv) return "";
      return `<span class="pet-badge" title="宠物训练师">🐾 Lv.${lv} ${petTitle(lv)}</span>`;
    }
    // 作者名片：有公开资料的链接到 TA 的主页，否则纯文本（如管理员 / 已注销）。
    function authorChip(username) {
      const inner = `${avatarHtml(username)}<span class="author">${escapeHtml(username || "匿名")}</span>`;
      return authorsMap[username]
        ? `<a class="author-link author-chip" href="${profileHref(username)}" title="查看 ${escapeHtml(username || "")} 的主页">${inner}</a>`
        : `<span class="author-chip">${inner}</span>`;
    }
    const USERNAME_RE = /^[一-龥A-Za-z0-9_-]{2,20}$/;

    // 冷启动重试（与项目页一致：免费实例闲置后首访需要 30~60 秒唤醒）。
    const RETRY_DELAYS = [1500, 2500, 4000, 6000, 8000, 10000];
    const COLD = new Set([502, 503, 504]);
    const delay = (ms) => new Promise((r) => setTimeout(r, ms));
    async function api(path, options = {}, { retries = 6, onWaking } = {}) {
      let lastError;
      for (let attempt = 0; ; attempt++) {
        try {
          const res = await fetch(API_BASE + path, options);
          const raw = await res.text();
          let data = null;
          try { data = raw ? JSON.parse(raw) : null; } catch { data = null; }
          if (COLD.has(res.status) && data === null && attempt < retries) {
            if (onWaking) onWaking(attempt + 1);
            await delay(RETRY_DELAYS[Math.min(attempt, RETRY_DELAYS.length - 1)]);
            continue;
          }
          return { ok: res.ok, status: res.status, data };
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

    // ---- 会话：确认登录身份；未登录跳到 /welcome ----
    async function loadSession() {
      const v = token(VISITOR_KEY);
      const a = token(ADMIN_KEY);
      try {
        if (v) {
          const res = await api("/api/access/verify", { headers: accessHeaders() });
          if (res.ok && res.data && res.data.authenticated) {
            me = { email: res.data.email, username: res.data.username || null, isAdmin: false };
            return true;
          }
          localStorage.removeItem(VISITOR_KEY);
        }
        if (a) {
          const res = await api("/api/auth/verify", { headers: accessHeaders() });
          if (res.ok && res.data && res.data.authenticated) {
            me = { email: null, username: res.data.username || "管理员", isAdmin: true };
            return true;
          }
          localStorage.removeItem(ADMIN_KEY);
        }
      } catch {}
      return false;
    }

    function renderMe() {
      const el = document.getElementById("me");
      if (!me) { el.textContent = ""; return; }
      if (me.username) {
        el.innerHTML = `登录身份：<b>${escapeHtml(me.username)}</b>${me.isAdmin ? "（站长）" : ""}`;
      } else {
        el.textContent = "登录身份：尚未设置用户名";
      }
    }

    // ---- 设置用户名（老账号补设）----
    function showUsernameGate(show) {
      document.getElementById("username-gate").hidden = !show;
      document.getElementById("compose-toggle").hidden = show || !me;
    }
    async function submitUsername() {
      const input = document.getElementById("set-username");
      const msg = document.getElementById("set-username-msg");
      const btn = document.getElementById("set-username-btn");
      const username = input.value.trim();
      if (!USERNAME_RE.test(username)) { setMsg(msg, "用户名需为 2~20 位的中文、字母、数字、下划线或连字符。", "error"); return; }
      btn.disabled = true; setMsg(msg, "正在保存…");
      try {
        const res = await api("/api/access/username", {
          method: "POST", headers: accessHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({ username }),
        });
        if (!res.ok) { setMsg(msg, (res.data && res.data.message) || "保存失败。", "error"); btn.disabled = false; return; }
        me.username = res.data.username;
        setMsg(msg, "已保存 ✓", "success");
        renderMe();
        showUsernameGate(false);
      } catch {
        setMsg(msg, "网络异常，请稍后再试。", "error");
        btn.disabled = false;
      }
    }

    // ---- 视图切换 ----
    function showList() {
      currentPostId = null;
      document.getElementById("detail-view").hidden = true;
      document.getElementById("list-view").hidden = false;
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    function showDetail() {
      document.getElementById("list-view").hidden = true;
      document.getElementById("detail-view").hidden = false;
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    // 点赞按钮（列表与详情共用）。
    function likeBtnHtml(p) {
      return `<button type="button" class="like-btn${p.liked ? " liked" : ""}" data-like="${escapeHtml(p.id)}" aria-pressed="${p.liked ? "true" : "false"}" title="点赞">
        <span class="like-ic">♥</span><span class="like-n">${p.likeCount || 0}</span></button>`;
    }
    function updateLikeButton(btn, liked, count) {
      btn.classList.toggle("liked", !!liked);
      btn.setAttribute("aria-pressed", liked ? "true" : "false");
      const n = btn.querySelector(".like-n");
      if (n) n.textContent = count;
    }
    async function toggleLike(id, btn) {
      btn.disabled = true;
      try {
        const res = await api("/api/forum/posts/" + encodeURIComponent(id) + "/like", {
          method: "POST", headers: accessHeaders(),
        });
        if (res.status === 401) { window.location.href = "/welcome"; return; }
        if (!res.ok) { alert((res.data && res.data.message) || "操作失败。"); return; }
        updateLikeButton(btn, res.data.liked, res.data.likeCount);
      } catch {
        alert("网络异常，请稍后再试。");
      } finally {
        btn.disabled = false;
      }
    }

    // ---- 帖子列表 ----
    function postCardHtml(p, i) {
      return `
        <article class="post-card" data-id="${escapeHtml(p.id)}" style="--i:${i}">
          <h3>${escapeHtml(p.title)}</h3>
          <div class="post-meta">
            ${authorChip(p.authorUsername)}${petBadge(p.authorUsername)}
            <span>${escapeHtml(fmtDate(p.createdAt))}</span>
            <span class="badge">💬 ${p.replyCount || 0}</span>
            ${likeBtnHtml(p)}
          </div>
          <p class="post-excerpt">${escapeHtml(p.excerpt || "")}</p>
        </article>`;
    }

    async function loadPosts() {
      const wrap = document.getElementById("posts");
      wrap.innerHTML = `<div class="loading">正在加载帖子…</div>`;
      try {
        const res = await api("/api/forum/posts", { headers: accessHeaders() }, {
          onWaking: (n) => { wrap.innerHTML = `<div class="loading">服务器正在唤醒，请稍候…（第 ${n} 次重试）<br>免费服务器闲置后会休眠，首次访问需要 30~60 秒。</div>`; },
        });
        if (res.status === 401) { window.location.href = "/welcome"; return; }
        if (!res.ok) throw new Error((res.data && res.data.message) || "加载失败。");
        if (res.data && res.data.needsMigration) {
          wrap.innerHTML = `<div class="error">论坛功能尚未初始化。请先在 Supabase 执行 <b>data/migration-add-forum.sql</b> 后刷新本页。</div>`;
          return;
        }
        authorsMap = (res.data && res.data.authors) || {};
        const posts = (res.data && res.data.posts) || [];
        if (!posts.length) { wrap.innerHTML = `<div class="empty">还没有帖子，来发表第一篇吧。</div>`; return; }
        wrap.innerHTML = posts.map((p, i) => postCardHtml(p, i)).join("");
      } catch (error) {
        wrap.innerHTML = `<div class="error">${escapeHtml(error.message)}</div>`;
      }
    }

    // ---- 发帖 ----
    async function submitPost() {
      const title = document.getElementById("post-title").value.trim();
      const content = document.getElementById("post-content").value.trim();
      const msg = document.getElementById("post-msg");
      const btn = document.getElementById("post-submit");
      if (!title) { setMsg(msg, "请填写标题。", "error"); return; }
      if (!content) { setMsg(msg, "请填写正文。", "error"); return; }
      btn.disabled = true; setMsg(msg, "正在发布…");
      try {
        const res = await api("/api/forum/posts", {
          method: "POST", headers: accessHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({ title, content }),
        });
        if (res.status === 401) { window.location.href = "/welcome"; return; }
        if (res.status === 403 && res.data && res.data.code === "USERNAME_REQUIRED") {
          setMsg(msg, "请先设置用户名。", "error"); btn.disabled = false; showUsernameGate(true); return;
        }
        if (!res.ok) { setMsg(msg, (res.data && res.data.message) || "发布失败。", "error"); btn.disabled = false; return; }
        document.getElementById("post-title").value = "";
        document.getElementById("post-content").value = "";
        setMsg(msg, "");
        document.getElementById("compose-panel").hidden = true;
        btn.disabled = false;
        await loadPosts();
      } catch {
        setMsg(msg, "网络异常，请稍后再试。", "error");
        btn.disabled = false;
      }
    }

    // ---- 帖子详情 + 回复 ----
    function detailPostHtml(p) {
      return `
        <div class="detail-head author-lg">
          <div class="author-chip" style="align-items:flex-start;">
            ${authorsMap[p.authorUsername]
              ? `<a class="author-link" href="${profileHref(p.authorUsername)}" title="查看主页">${avatarHtml(p.authorUsername)}</a>`
              : avatarHtml(p.authorUsername)}
            <div>
              <h2 style="margin:0 0 4px;">${escapeHtml(p.title)}</h2>
              <div class="post-meta" style="margin:0;">
                ${authorsMap[p.authorUsername]
                  ? `<a class="author-link author" href="${profileHref(p.authorUsername)}">${escapeHtml(p.authorUsername || "匿名")}</a>`
                  : `<span class="author">${escapeHtml(p.authorUsername || "匿名")}</span>`}
                ${petBadge(p.authorUsername)}
                <span>${escapeHtml(fmtDate(p.createdAt))}</span>
              </div>
              ${(authorsMap[p.authorUsername] && authorsMap[p.authorUsername].bio) ? `<p class="author-bio">${escapeHtml(authorsMap[p.authorUsername].bio)}</p>` : ""}
            </div>
          </div>
          ${p.canDelete ? `<button type="button" class="button button-ghost button-danger" data-del-post="${escapeHtml(p.id)}">删除帖子</button>` : ""}
        </div>
        <div class="md-body" style="margin-top:14px;">${mdToSafeHtml(p.content)}</div>
        <div class="post-meta" style="margin-top:18px;margin-bottom:0;">${likeBtnHtml(p)}</div>`;
    }
    function replyHtml(r) {
      return `
        <div class="reply" data-reply="${escapeHtml(r.id)}">
          <div class="reply-meta">
            ${authorChip(r.authorUsername)}${petBadge(r.authorUsername)}
            <span>${escapeHtml(fmtDate(r.createdAt))}</span>
            ${r.canDelete ? `<button type="button" class="button button-ghost button-danger" data-del-reply="${escapeHtml(r.id)}" style="padding:2px 8px;">删除</button>` : ""}
          </div>
          <p class="reply-body">${escapeHtml(r.content)}</p>
        </div>`;
    }

    async function openPost(id) {
      currentPostId = id;
      showDetail();
      const postEl = document.getElementById("detail-post");
      const repliesEl = document.getElementById("replies");
      postEl.innerHTML = `<div class="loading">正在加载…</div>`;
      repliesEl.innerHTML = "";
      try {
        const res = await api("/api/forum/posts/" + encodeURIComponent(id), { headers: accessHeaders() });
        if (res.status === 401) { window.location.href = "/welcome"; return; }
        if (res.status === 404) { postEl.innerHTML = `<div class="error">帖子不存在或已被删除。</div>`; return; }
        if (!res.ok) throw new Error((res.data && res.data.message) || "加载失败。");
        authorsMap = res.data.authors || {};
        postEl.innerHTML = detailPostHtml(res.data.post);
        const replies = res.data.replies || [];
        document.getElementById("replies-title").textContent = `讨论（${replies.length}）`;
        repliesEl.innerHTML = replies.length ? replies.map(replyHtml).join("") : `<div class="empty">还没有回复，来抢沙发。</div>`;
      } catch (error) {
        postEl.innerHTML = `<div class="error">${escapeHtml(error.message)}</div>`;
      }
    }

    async function submitReply() {
      if (!currentPostId) return;
      const ta = document.getElementById("reply-content");
      const msg = document.getElementById("reply-msg");
      const btn = document.getElementById("reply-submit");
      const content = ta.value.trim();
      if (!content) { setMsg(msg, "请填写回复内容。", "error"); return; }
      btn.disabled = true; setMsg(msg, "正在提交…");
      try {
        const res = await api("/api/forum/posts/" + encodeURIComponent(currentPostId) + "/replies", {
          method: "POST", headers: accessHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({ content }),
        });
        if (res.status === 401) { window.location.href = "/welcome"; return; }
        if (res.status === 403 && res.data && res.data.code === "USERNAME_REQUIRED") {
          setMsg(msg, "请先设置用户名。", "error"); btn.disabled = false; showList(); showUsernameGate(true); return;
        }
        if (!res.ok) { setMsg(msg, (res.data && res.data.message) || "回复失败。", "error"); btn.disabled = false; return; }
        ta.value = ""; setMsg(msg, "");
        btn.disabled = false;
        await openPost(currentPostId);
      } catch {
        setMsg(msg, "网络异常，请稍后再试。", "error");
        btn.disabled = false;
      }
    }

    async function deletePost(id) {
      if (!confirm("确定删除这篇帖子吗？该帖子下的回复也会一并删除。")) return;
      try {
        const res = await api("/api/forum/posts/" + encodeURIComponent(id), { method: "DELETE", headers: accessHeaders() });
        if (!res.ok) { alert((res.data && res.data.message) || "删除失败。"); return; }
        showList();
        await loadPosts();
      } catch { alert("网络异常，请稍后再试。"); }
    }
    async function deleteReply(id) {
      if (!confirm("确定删除这条回复吗？")) return;
      try {
        const res = await api("/api/forum/replies/" + encodeURIComponent(id), { method: "DELETE", headers: accessHeaders() });
        if (!res.ok) { alert((res.data && res.data.message) || "删除失败。"); return; }
        await openPost(currentPostId);
      } catch { alert("网络异常，请稍后再试。"); }
    }

    // ---- 事件绑定 ----
    document.getElementById("set-username-btn").addEventListener("click", submitUsername);
    document.getElementById("compose-toggle").addEventListener("click", () => {
      const panel = document.getElementById("compose-panel");
      panel.hidden = !panel.hidden;
      if (!panel.hidden) document.getElementById("post-title").focus();
    });
    document.getElementById("compose-cancel").addEventListener("click", () => {
      document.getElementById("compose-panel").hidden = true;
      setMsg(document.getElementById("post-msg"), "");
    });
    document.getElementById("post-submit").addEventListener("click", submitPost);
    document.getElementById("back-btn").addEventListener("click", showList);
    document.getElementById("reply-submit").addEventListener("click", submitReply);

    document.getElementById("posts").addEventListener("click", (e) => {
      if (e.target.closest("a.author-link")) return; // 点作者名片 → 跳主页
      const likeBtn = e.target.closest("[data-like]");
      if (likeBtn) { toggleLike(likeBtn.getAttribute("data-like"), likeBtn); return; }
      const card = e.target.closest(".post-card");
      if (card) openPost(card.dataset.id);
    });
    document.getElementById("detail-post").addEventListener("click", (e) => {
      const likeBtn = e.target.closest("[data-like]");
      if (likeBtn) { toggleLike(likeBtn.getAttribute("data-like"), likeBtn); return; }
      const delBtn = e.target.closest("[data-del-post]");
      if (delBtn) deletePost(delBtn.getAttribute("data-del-post"));
    });
    document.getElementById("replies").addEventListener("click", (e) => {
      const delBtn = e.target.closest("[data-del-reply]");
      if (delBtn) deleteReply(delBtn.getAttribute("data-del-reply"));
    });

    // ---- 初始化 ----
    (async function init() {
      const ok = await loadSession();
      document.getElementById("checking").hidden = true;
      if (!ok) {
        // 未登录：只显示登录门禁，不渲染论坛内容。
        document.getElementById("auth-gate").hidden = false;
        return;
      }
      document.getElementById("forum-main").hidden = false;
      renderMe();
      // 已登录但还没用户名 → 先引导设置；否则可发帖。
      showUsernameGate(!me.username);
      await loadPosts();
      // 支持从主页/链接直接打开某帖：/forum?post=<id>
      const wantPost = new URLSearchParams(location.search).get("post");
      if (wantPost) openPost(wantPost);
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
