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
    function initialChar(name) { return Array.from(String(name || "").trim())[0]?.toUpperCase() || "?"; }
    function avatarHtml(username) {
      const url = authorsMap[username]?.avatar;
      const initial = escapeHtml(initialChar(username));
      return `<span class="avatar avatar-fallback" aria-hidden="true">${initial}${url
        ? `<img src="${escapeHtml(url)}" alt="" onerror="this.remove()">` : ""}</span>`;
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
        <span class="like-ic" aria-hidden="true">♥</span>点赞 <span class="like-n">${Number(p.likeCount) || 0}</span></button>
        <span class="like-message" role="status"></span>`;
    }
    function updateLikeButton(btn, liked, count) {
      btn.classList.toggle("liked", !!liked);
      btn.setAttribute("aria-pressed", liked ? "true" : "false");
      const n = btn.querySelector(".like-n");
      if (n) n.textContent = count;
    }
    const search = document.getElementById("post-search");
    const order = document.getElementById("post-order");
    const postsEl = document.getElementById("posts");
    let listPosts = [];
    const pendingLikes = new Set();

    function syncLike(id, liked, count) {
      const post = listPosts.find(item => item.id === id);
      if (post) Object.assign(post, { liked, likeCount: count });
      for (const button of document.querySelectorAll("#forum-main [data-like]")) {
        if (button.dataset.like === id) updateLikeButton(button, liked, count);
      }
    }

    async function toggleLike(id, btn) {
      if (pendingLikes.has(id)) return;
      pendingLikes.add(id);
      btn.disabled = true;
      const message = btn.nextElementSibling;
      message.textContent = "";
      try {
        // Retrying a toggle after a lost response can undo the original like.
        const res = await api("/api/forum/posts/" + encodeURIComponent(id) + "/like", {
          method: "POST", headers: accessHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({ liked: btn.getAttribute("aria-pressed") !== "true" }),
        }, { retries: 0 });
        if (res.status === 401) { window.location.href = "/welcome"; return; }
        if (!res.ok) {
          message.textContent = res.status === 404 ? "帖子已删除或不可见，请刷新列表。"
            : res.data?.code === "MIGRATION_REQUIRED" ? "点赞功能尚未启用，请联系站长。"
            : res.data?.message || "点赞失败，请稍后再试。";
          return;
        }
        syncLike(id, res.data.liked, res.data.likeCount);
        if (order.value === "likes") renderPosts();
      } catch {
        message.textContent = "网络异常，请刷新确认点赞状态。";
      } finally {
        pendingLikes.delete(id);
        btn.disabled = false;
      }
    }

    function postCardHtml(p, i) {
      const href = "/forum?post=" + encodeURIComponent(p.id);
      const replies = Number(p.replyCount) || 0;
      return `
        <article class="post-card" data-id="${escapeHtml(p.id)}" style="--i:${i}">
          <div class="post-meta">
            ${authorChip(p.authorUsername)}${petBadge(p.authorUsername)}
            <time>${escapeHtml(fmtDate(p.createdAt))}</time>
          </div>
          <h3><a class="post-title" href="${href}">${escapeHtml(p.title)}</a></h3>
          <p class="post-excerpt">${escapeHtml(p.excerpt || "")}</p>
          <div class="post-actions">
            <a class="reply-link" href="${href}">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 3v-3a2 2 0 0 1-1-2V6a2 2 0 0 1 2-2Z"/></svg>
              ${replies ? replies + " 条回复" : "参与讨论"}
            </a>
            ${likeBtnHtml(p)}
          </div>
        </article>`;
    }

    function renderPosts() {
      const query = search.value.trim().toLowerCase();
      const results = listPosts.filter(p => [p.title, p.authorUsername, p.excerpt]
        .some(value => (value || "").toLowerCase().includes(query)));
      if (order.value !== "recent") {
        const field = order.value === "likes" ? "likeCount" : "replyCount";
        results.sort((a, b) => (b[field] || 0) - (a[field] || 0));
      }
      document.getElementById("post-total").textContent = results.length;
      postsEl.innerHTML = results.length ? results.map(postCardHtml).join("")
        : `<div class="empty">${query ? "没有匹配的帖子，试试其他关键词。" : "还没有帖子，来发表第一篇吧。"}</div>`;
    }
    search.addEventListener("input", renderPosts);
    order.addEventListener("change", renderPosts);

    async function loadPosts() {
      const wrap = document.getElementById("posts");
      document.getElementById("forum-tools").hidden = true;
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
        listPosts = res.data.posts || [];
        document.getElementById("forum-tools").hidden = false;
        renderPosts();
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
        search.value = "";
        order.value = "recent";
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
        if (currentPostId !== id) return;
        authorsMap = { ...authorsMap, ...res.data.authors };
        postEl.innerHTML = detailPostHtml(res.data.post);
        const replies = res.data.replies || [];
        const listed = listPosts.find(item => item.id === id);
        if (listed && listed.replyCount !== replies.length) {
          listed.replyCount = replies.length;
          renderPosts();
        }
        if (!pendingLikes.has(id)) syncLike(id, res.data.post.liked, res.data.post.likeCount);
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
      if (!card || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      openPost(card.dataset.id);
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
