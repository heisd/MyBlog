import { getApiBase } from "../lib/api-base.js";
import { likeButton, bindLikes } from "../lib/like-button.js";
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
    const API_BASE = getApiBase();
    const VISITOR_KEY = "visitorAccessToken";
    const ADMIN_KEY = "adminToken";
    const AVATAR_PH = "data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Crect%20width=%2264%22%20height=%2264%22%20fill=%22%23efe0cd%22/%3E%3Ccircle%20cx=%2232%22%20cy=%2225%22%20r=%2212%22%20fill=%22%23b88c5a%22/%3E%3Cpath%20d=%22M12%2058c0-12%2010-19%2020-19s20%207%2020%2019%22%20fill=%22%23b88c5a%22/%3E%3C/svg%3E";

    let currentUser = null;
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
      return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;
    }
    function imgFallback(el) { el.onerror = null; el.src = AVATAR_PH; }
    function petTitle(lv) { if (lv >= 50) return "传奇训练师"; if (lv >= 20) return "宠物大师"; if (lv >= 10) return "资深训练师"; if (lv >= 5) return "训练师"; return "见习训练师"; }
    function targetUsername() {
      const q = new URLSearchParams(location.search).get("u");
      if (q) return q;
      const m = location.pathname.match(/^\/u\/(.+)$/);
      return m ? decodeURIComponent(m[1]) : "";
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
    async function loggedIn() {
      const v = token(VISITOR_KEY), a = token(ADMIN_KEY);
      try {
        if (v) { const r = await api("/api/access/verify", { headers: accessHeaders() }); if (r.ok && r.data && r.data.authenticated) return true; localStorage.removeItem(VISITOR_KEY); }
        if (a) { const r = await api("/api/auth/verify", { headers: accessHeaders() }); if (r.ok && r.data && r.data.authenticated) return true; localStorage.removeItem(ADMIN_KEY); }
      } catch {}
      return false;
    }

    function heroHtml(u) {
      const since = u.joinedAt ? `加入于 ${escapeHtml(fmtDate(u.joinedAt))}　·　` : "";
      return `
        <div class="profile-hero">
          <img class="avatar-lg" src="${escapeHtml(u.avatar || AVATAR_PH)}" alt="${escapeHtml(u.username)}" onerror="imgFallback(this)">
          <div style="flex:1 1 240px;">
            <h1 class="pname">${escapeHtml(u.username)}</h1>
            <p class="pmeta">${since}${u.petLevel ? `🐾 Lv.${u.petLevel} ${petTitle(u.petLevel)}` : "活跃创作者"}</p>
            <p class="pbio">${u.bio ? escapeHtml(u.bio) : "这位用户还没有填写自我介绍。"}</p>
            <div class="stat-row">
              <span class="stat"><b>${u.postCount || 0}</b><span>文章</span></span>
              <span class="stat"><b id="total-likes">${u.totalLikes || 0}</b><span>获赞</span></span>
              <span class="stat"><b>${u.totalReplies || 0}</b><span>讨论</span></span>
              ${u.isSelf ? '<a class="stat" href="/space?follows=followers">' : '<span class="stat">'}<b id="followers-n">${u.followers || 0}</b><span>粉丝</span>${u.isSelf ? "</a>" : "</span>"}
              ${u.isSelf ? '<a class="stat" href="/space?follows=following">' : '<span class="stat">'}<b>${u.following || 0}</b><span>关注</span>${u.isSelf ? "</a>" : "</span>"}
            </div>
            ${u.canFollow ? `<div style="margin-top:14px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <button type="button" class="button ${u.isFollowing ? "button-secondary" : "button-primary"}" id="follow-btn">${u.isFollowing ? "取消关注" : u.followsYou ? "回关" : "+ 关注"}</button>
              ${u.canMessage
                ? `<a class="button button-secondary" href="/messages?to=${encodeURIComponent(u.username)}">✉ 私信</a>`
                : `<span class="msg" style="min-height:auto;">互相关注后可私信</span>`}
              <span class="msg" id="follow-msg" style="min-height:auto;"></span>
            </div>` : ""}
          </div>
        </div>`;
    }
    function postCardHtml(p) {
      return `
        <article class="post-card" data-id="${escapeHtml(p.id)}">
          <h3>${escapeHtml(p.title)}</h3>
          <div class="post-meta">
            <span>${escapeHtml(fmtDate(p.createdAt))}</span>
            <span class="badge">💬 ${p.replyCount || 0}</span>
            ${likeButton(p)}
          </div>
          <p class="post-excerpt">${escapeHtml(p.excerpt || "")}</p>
        </article>`;
    }

    async function loadProfile() {
      const uname = targetUsername();
      const heroEl = document.getElementById("profile-hero-panel");
      const postsEl = document.getElementById("posts");
      if (!uname) { heroEl.innerHTML = `<div class="error">未指定用户。</div>`; return; }
      heroEl.innerHTML = `<div class="loading">正在加载主页…</div>`;
      try {
        const r = await api("/api/users/" + encodeURIComponent(uname), { headers: accessHeaders() }, {
          onWaking: (n) => { heroEl.innerHTML = `<div class="loading">服务器正在唤醒，请稍候…（第 ${n} 次重试）</div>`; },
        });
        if (r.status === 401) { window.location.href = "/welcome"; return; }
        if (r.status === 404) { heroEl.innerHTML = `<div class="error">用户「${escapeHtml(uname)}」不存在。</div>`; return; }
        if (!r.ok) throw new Error((r.data && r.data.message) || "加载失败。");
        const u = r.data.user, posts = r.data.posts || [];
        currentUser = u;
        document.title = `${u.username} 的主页 | Heisd.Stark`;
        heroEl.innerHTML = heroHtml(u);
        document.getElementById("posts-title").textContent = `${u.username} 发布的文章（${posts.length}）`;
        postsEl.innerHTML = posts.length ? posts.map(postCardHtml).join("") : `<div class="empty">这位用户还没有发布过文章。</div>`;
      } catch (e) {
        heroEl.innerHTML = `<div class="error">${escapeHtml(e.message)}</div>`;
      }
    }

    async function followToggle() {
      const btn = document.getElementById("follow-btn");
      if (!btn || !currentUser) return;
      btn.disabled = true;
      try {
        const r = await api("/api/users/" + encodeURIComponent(currentUser.username) + "/follow", {
          method: "POST", headers: accessHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({ following: !currentUser.isFollowing }),
        }, { retries: 0 });
        if (r.status === 401) { window.location.href = "/welcome"; return; }
        if (!r.ok) { const m = document.getElementById("follow-msg"); if (m) { m.textContent = (r.data && r.data.message) || "操作失败。"; m.className = "msg error"; } btn.disabled = false; return; }
        currentUser.isFollowing = r.data.following;
        currentUser.followers = r.data.followers;
        currentUser.canMessage = currentUser.isMutual = currentUser.isFollowing && currentUser.followsYou;
        document.getElementById("profile-hero-panel").innerHTML = heroHtml(currentUser);
        document.getElementById("follow-msg").textContent = currentUser.isMutual ? "已互相关注" : currentUser.isFollowing ? "已关注" : "已取消关注";
      } catch {
        btn.disabled = false;
        document.getElementById("follow-msg").textContent = "网络异常，请刷新确认关注状态。";
      }
    }

    bindLikes(document.getElementById("posts"), API_BASE, accessHeaders, "post", (id, data, previous) => {
      const total = document.getElementById("total-likes");
      currentUser.totalLikes = Math.max(0, (currentUser.totalLikes || 0) + data.likeCount - previous);
      total.textContent = currentUser.totalLikes;
    });
    document.getElementById("posts").addEventListener("click", (e) => {
      const card = e.target.closest(".post-card");
      if (card) window.location.href = "/forum?post=" + encodeURIComponent(card.dataset.id);
    });
    document.getElementById("profile-hero-panel").addEventListener("click", (e) => {
      if (e.target.closest("#follow-btn")) followToggle();
    });

    (async function init() {
      const ok = await loggedIn();
      document.getElementById("checking").hidden = true;
      if (!ok) { document.getElementById("auth-gate").hidden = false; return; }
      document.getElementById("profile-main").hidden = false;
      await loadProfile();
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
