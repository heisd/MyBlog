import { getApiBase } from "../lib/api-base.js";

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

    let currentPeer = null;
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
    function fmtTime(v) {
      if (!v) return ""; const d = new Date(v); if (isNaN(d.getTime())) return "";
      const p = (n) => String(n).padStart(2,"0");
      const now = new Date();
      const sameDay = d.toDateString() === now.toDateString();
      return sameDay ? `${p(d.getHours())}:${p(d.getMinutes())}` : `${d.getMonth()+1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}`;
    }
    function imgFallback(el) { el.onerror = null; el.src = AVATAR_PH; }
    function avatarImg(url, cls) { return `<img class="avatar ${cls || ""}" src="${escapeHtml(url || AVATAR_PH)}" alt="" onerror="imgFallback(this)">`; }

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
        if (a) { const r = await api("/api/auth/verify", { headers: accessHeaders() }); if (r.ok && r.data && r.data.authenticated) return r.data && !r.data.username ? true : true; localStorage.removeItem(ADMIN_KEY); }
      } catch {}
      return false;
    }

    // ---- 会话列表 ----
    function convHtml(c) {
      return `
        <div class="conv${currentPeer === c.username ? " active" : ""}" data-u="${escapeHtml(c.username)}">
          ${avatarImg(c.avatar)}
          <div class="ci">
            <div class="cname"><span>${escapeHtml(c.username)}${c.unread ? `<span class="unread-dot">${c.unread}</span>` : ""}</span><span class="t">${escapeHtml(fmtTime(c.lastAt))}</span></div>
            <div class="clast">${c.mine ? "你: " : ""}${escapeHtml(c.lastMessage || "")}</div>
          </div>
        </div>`;
    }
    async function loadConversations() {
      const wrap = document.getElementById("conv-list");
      wrap.innerHTML = `<div class="loading">加载中…</div>`;
      try {
        const r = await api("/api/messages", { headers: accessHeaders() });
        if (r.status === 401) { window.location.href = "/welcome"; return; }
        if (!r.ok) throw new Error((r.data && r.data.message) || "加载失败。");
        if (r.data && r.data.needsMigration) { wrap.innerHTML = `<div class="error">私信功能尚未初始化。</div>`; return; }
        const list = (r.data && r.data.conversations) || [];
        wrap.innerHTML = list.length ? list.map(convHtml).join("") : `<div class="empty">还没有私信。</div>`;
      } catch (e) { wrap.innerHTML = `<div class="error">${escapeHtml(e.message)}</div>`; }
    }

    // ---- 会话内容 ----
    let currentCanMessage = false;
    let threadTimer = null;
    function dayKey(v) { const d = new Date(v); return isNaN(d.getTime()) ? "" : `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`; }
    function dayLabel(v) {
      const d = new Date(v); if (isNaN(d.getTime())) return "";
      const now = new Date();
      const ymd = (x) => `${x.getFullYear()}-${x.getMonth()+1}-${x.getDate()}`;
      const y = new Date(now); y.setDate(now.getDate() - 1);
      if (ymd(d) === ymd(now)) return "今天";
      if (ymd(d) === ymd(y)) return "昨天";
      return d.getFullYear() === now.getFullYear() ? `${d.getMonth()+1}月${d.getDate()}日` : `${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日`;
    }
    function dividerHtml(v) { return `<div class="day-sep" data-day="${dayKey(v)}">${escapeHtml(dayLabel(v))}</div>`; }
    function bubbleHtml(m) {
      const acts = m.mine
        ? `<span class="bact" data-act="recall" data-id="${escapeHtml(m.id)}">撤回</span><span class="bact" data-act="me" data-id="${escapeHtml(m.id)}">删除</span>`
        : `<span class="bact" data-act="me" data-id="${escapeHtml(m.id)}">删除</span>`;
      return `<div class="bubble ${m.mine ? "me" : "them"}" data-mid="${escapeHtml(m.id)}" data-day="${dayKey(m.createdAt)}">${escapeHtml(m.content)}<span class="bt">${escapeHtml(fmtTime(m.createdAt))} · ${acts}</span></div>`;
    }
    function buildMessagesHtml(messages) {
      let html = "", prev = "";
      for (const m of messages) {
        const k = dayKey(m.createdAt);
        if (k !== prev) { html += dividerHtml(m.createdAt); prev = k; }
        html += bubbleHtml(m);
      }
      return html;
    }
    function onBubbleAction(e) {
      const a = e.target.closest(".bact");
      if (a) msgAction(a.getAttribute("data-id"), a.getAttribute("data-act"));
    }
    async function msgAction(id, scope) {
      if (scope === "recall" && !confirm("撤回这条消息？双方都将不再看到。")) return;
      if (scope === "me" && !confirm("从你这一侧删除这条消息？")) return;
      try {
        const r = await api("/api/messages/" + encodeURIComponent(id), { method: "DELETE", headers: accessHeaders({ "Content-Type": "application/json" }), body: JSON.stringify({ scope }) }, { retries: 1 });
        if (!r.ok) { alert((r.data && r.data.message) || "操作失败。"); return; }
        const sel = window.CSS && CSS.escape ? CSS.escape(id) : id;
        const el = document.querySelector('.bubble[data-mid="' + sel + '"]');
        if (el) el.remove();
        loadConversations();
      } catch { alert("网络异常，请稍后再试。"); }
    }
    function renderThread(peer, messages, canMessage) {
      const t = document.getElementById("thread");
      const foot = canMessage
        ? `<div class="thread-foot">
             <textarea id="dm-input" placeholder="输入私信内容，Enter 发送，Shift+Enter 换行…"></textarea>
             <button type="button" class="button button-primary" id="dm-send">发送</button>
           </div>`
        : `<div class="dm-notice">需要与 <b>${escapeHtml(peer.username)}</b> 互相关注后才能发私信。去 <a href="/u/${encodeURIComponent(peer.username)}">TA 的主页</a> 关注一下吧。</div>`;
      t.innerHTML = `
        <div class="thread-head">
          <a href="/u/${encodeURIComponent(peer.username)}" title="查看主页">${avatarImg(peer.avatar, "avatar-sm")}<span>${escapeHtml(peer.username)}</span></a>
        </div>
        <div class="thread-body" id="thread-body">
          ${messages.length ? buildMessagesHtml(messages) : `<div class="empty">还没有消息${canMessage ? "，发送第一条吧。" : "。"}</div>`}
        </div>
        <div class="typing-ind" id="typing-ind" hidden>${escapeHtml(peer.username)} 正在输入<span class="dots"><span>.</span><span>.</span><span>.</span></span></div>
        ${foot}`;
      const body = document.getElementById("thread-body");
      body.scrollTop = body.scrollHeight;
      body.addEventListener("click", onBubbleAction);
      if (canMessage) {
        const input = document.getElementById("dm-input");
        input.focus();
        input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } });
        input.addEventListener("input", maybeSendTyping);
        document.getElementById("dm-send").addEventListener("click", sendMessage);
      }
    }
    async function openThread(username) {
      currentPeer = username;
      document.querySelectorAll(".conv").forEach((el) => el.classList.toggle("active", el.dataset.u === username));
      const t = document.getElementById("thread");
      t.innerHTML = `<div class="placeholder">加载会话…</div>`;
      try {
        const r = await api("/api/messages/" + encodeURIComponent(username), { headers: accessHeaders() });
        if (r.status === 401) { window.location.href = "/welcome"; return; }
        if (r.status === 404) { t.innerHTML = `<div class="placeholder">用户「${escapeHtml(username)}」不存在。</div>`; return; }
        if (!r.ok) throw new Error((r.data && r.data.message) || "加载失败。");
        currentCanMessage = !!r.data.canMessage;
        renderThread(r.data.peer, r.data.messages || [], currentCanMessage);
        loadConversations(); // 进入会话后未读已清，刷新左侧
        startThreadPolling();
      } catch (e) { t.innerHTML = `<div class="placeholder error">${escapeHtml(e.message)}</div>`; }
    }
    async function sendMessage() {
      if (!currentPeer) return;
      const input = document.getElementById("dm-input");
      const btn = document.getElementById("dm-send");
      const content = input.value.trim();
      if (!content) return;
      btn.disabled = true;
      try {
        const r = await api("/api/messages", { method: "POST", headers: accessHeaders({ "Content-Type": "application/json" }), body: JSON.stringify({ to: currentPeer, content }) });
        if (r.status === 401) { window.location.href = "/welcome"; return; }
        if (!r.ok) { alert((r.data && r.data.message) || "发送失败。"); btn.disabled = false; return; }
        input.value = "";
        const body = document.getElementById("thread-body");
        const empty = body.querySelector(".empty"); if (empty) empty.remove();
        body.insertAdjacentHTML("beforeend", bubbleHtml(r.data));
        body.scrollTop = body.scrollHeight;
        btn.disabled = false;
        input.focus();
        loadConversations();
      } catch { alert("网络异常，请稍后再试。"); btn.disabled = false; }
    }

    // ---- 实时刷新（轮询）----
    function startThreadPolling() {
      clearInterval(threadTimer);
      threadTimer = setInterval(pollThread, 8000); // SSE 负责即时，这里作兜底
    }
    async function pollThread() {
      if (!currentPeer || document.hidden) return;
      let r;
      try { r = await api("/api/messages/" + encodeURIComponent(currentPeer), { headers: accessHeaders() }, { retries: 0 }); } catch { return; }
      if (!r || !r.ok || !r.data) return;
      reconcileMessages(r.data.messages || []);
    }
    function reconcileMessages(messages) {
      const body = document.getElementById("thread-body");
      if (!body) return;
      const newIds = messages.map((m) => String(m.id)).join(",");
      const curIds = Array.from(body.querySelectorAll(".bubble[data-mid]")).map((el) => el.getAttribute("data-mid")).join(",");
      if (newIds === curIds) return; // 无变化
      const nearBottom = body.scrollHeight - body.scrollTop - body.clientHeight < 90;
      const prevTop = body.scrollTop;
      body.innerHTML = messages.length ? buildMessagesHtml(messages) : `<div class="empty">还没有消息。</div>`;
      body.scrollTop = nearBottom ? body.scrollHeight : prevTop;
      loadConversations();
    }

    // ---- SSE 实时推送 + 正在输入 ----
    let es = null, lastTypingSent = 0, typingHideTimer = null;
    function openStream() {
      const v = token(VISITOR_KEY); if (!v || es) return;
      try {
        es = new EventSource(API_BASE + "/api/stream?token=" + encodeURIComponent(v));
        es.addEventListener("message", onPush);
        es.addEventListener("typing", onTyping);
      } catch {}
    }
    function onPush(e) {
      let d = {}; try { d = JSON.parse(e.data || "{}"); } catch {}
      loadConversations();
      if (currentPeer && (!d.from || d.from === currentPeer)) pollThread();
    }
    function onTyping(e) {
      let d = {}; try { d = JSON.parse(e.data || "{}"); } catch {}
      if (!currentPeer || d.from !== currentPeer) return;
      const el = document.getElementById("typing-ind"); if (!el) return;
      el.hidden = false;
      clearTimeout(typingHideTimer);
      typingHideTimer = setTimeout(() => { el.hidden = true; }, 4000);
    }
    function maybeSendTyping() {
      if (!currentPeer || !currentCanMessage) return;
      const now = Date.now();
      if (now - lastTypingSent < 3000) return;
      lastTypingSent = now;
      fetch(API_BASE + "/api/messages/typing", { method: "POST", headers: accessHeaders({ "Content-Type": "application/json" }), body: JSON.stringify({ to: currentPeer }) }).catch(() => {});
    }

    document.getElementById("conv-list").addEventListener("click", (e) => {
      const c = e.target.closest(".conv");
      if (c) {
        const u = c.dataset.u;
        history.replaceState(null, "", "/messages?to=" + encodeURIComponent(u));
        openThread(u);
      }
    });

    (async function init() {
      const ok = await loggedIn();
      document.getElementById("checking").hidden = true;
      if (!ok) { document.getElementById("auth-gate").hidden = false; return; }
      // 管理员无私信（无邮箱身份）
      if (!token(VISITOR_KEY) && token(ADMIN_KEY)) {
        document.getElementById("dm-main").hidden = false;
        document.getElementById("conv-list").innerHTML = `<div class="empty">私信为普通账号功能。</div>`;
        document.getElementById("thread").innerHTML = `<div class="placeholder">管理员账号暂不支持收发私信。</div>`;
        return;
      }
      document.getElementById("dm-main").hidden = false;
      openStream(); // 实时推送
      await loadConversations();
      const to = new URLSearchParams(location.search).get("to");
      if (to) openThread(to);
      // 会话列表定时刷新兜底（最近消息 / 未读）
      setInterval(() => { if (!document.hidden) loadConversations(); }, 15000);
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
