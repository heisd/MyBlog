/* 全局登录态：未登录在页眉放一个「登录」，已登录显示头像、用户名和退出。
   宠物和私信放进「更多」/ 移动菜单，避免再把一条登录做成第二个按钮。 */
(function () {
  "use strict";
  var API_BASE =
    location.hostname === "localhost" ||
    location.hostname === "127.0.0.1" ||
    location.hostname.endsWith(".onrender.com")
      ? ""
      : "https://myblogbackend-njns.onrender.com";
  var VKEY = "visitorAccessToken";
  var AKEY = "adminToken";
  var UKEY = "cachedUsername";
  var AVKEY = "cachedAvatar";
  var unreadCount = 0;

  function loggedIn() { return !!(localStorage.getItem(VKEY) || localStorage.getItem(AKEY)); }
  function clearAuth() {
    localStorage.removeItem(VKEY);
    localStorage.removeItem(AKEY);
    localStorage.removeItem(UKEY);
    localStorage.removeItem(AVKEY);
  }
  var AVATAR_PH = "data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20viewBox=%220%200%2064%2064%22%3E%3Crect%20width=%2264%22%20height=%2264%22%20fill=%22%23efe0cd%22/%3E%3Ccircle%20cx=%2232%22%20cy=%2225%22%20r=%2212%22%20fill=%22%23b88c5a%22/%3E%3Cpath%20d=%22M12%2058c0-12%2010-19%2020-19s20%207%2020%2019%22%20fill=%22%23b88c5a%22/%3E%3C/svg%3E";

  var style = document.createElement("style");
  style.textContent =
    ".nav-av{width:26px;height:26px;border-radius:50%;object-fit:cover;border:1px solid var(--line,#e5dbcf);background:var(--bg,#f0ddc8);flex:none}" +
    ".nav-dm-badge{background:var(--accent-btn,#9a4516);color:#fff;border-radius:999px;font-size:.72rem;font-weight:800;padding:1px 7px;margin-left:6px}";
  document.head.appendChild(style);

  function avatarNode() {
    var av = localStorage.getItem(AVKEY);
    var name = localStorage.getItem(UKEY) || "";
    var img = document.createElement("img");
    img.className = "nav-av";
    img.src = av || AVATAR_PH;
    img.alt = "";
    img.onerror = function () { img.onerror = null; img.src = AVATAR_PH; };
    return img;
  }

  function fillExtras() {
    document.querySelectorAll("[data-nav-extra]").forEach(function (slot) {
      slot.replaceChildren();
      if (!localStorage.getItem(VKEY)) return;
      var pet = document.createElement("a");
      pet.href = "/pets";
      pet.textContent = "宠物";
      slot.appendChild(pet);
      var dm = document.createElement("a");
      dm.href = "/messages";
      dm.appendChild(document.createTextNode("私信"));
      if (unreadCount > 0) {
        var badge = document.createElement("span");
        badge.className = "nav-dm-badge";
        badge.textContent = unreadCount > 99 ? "99+" : String(unreadCount);
        dm.appendChild(badge);
      }
      slot.appendChild(dm);
    });
  }

  function render() {
    var slot = document.querySelector("[data-auth-slot]");
    if (!slot) return;
    slot.replaceChildren();

    if (loggedIn()) {
      var who = document.createElement("a");
      who.href = "/space";
      who.title = "进入我的空间";
      who.appendChild(avatarNode());
      var nameSpan = document.createElement("span");
      nameSpan.className = "nav-auth-name";
      nameSpan.textContent = localStorage.getItem(UKEY) || "我的账号";
      who.appendChild(nameSpan);
      slot.appendChild(who);

      var out = document.createElement("a");
      out.className = "nav-auth-out";
      out.href = "#";
      out.textContent = "退出";
      out.addEventListener("click", function (e) {
        e.preventDefault();
        clearAuth();
        location.reload();
      });
      slot.appendChild(out);
    } else {
      var login = document.createElement("a");
      login.className = "site-login";
      login.href = "/welcome";
      login.textContent = "登录";
      if (location.pathname === "/welcome") login.setAttribute("aria-current", "page");
      slot.appendChild(login);
    }
    fillExtras();
  }

  function refresh() {
    var v = localStorage.getItem(VKEY);
    var a = localStorage.getItem(AKEY);
    if (v) {
      fetch(API_BASE + "/api/access/profile", { headers: { "X-Access-Token": v } })
        .then(function (r) {
          if (r.status === 401) { clearAuth(); render(); return null; }
          return r.ok ? r.json() : null;
        })
        .then(function (d) {
          if (!d) return;
          if (d.username) localStorage.setItem(UKEY, d.username); else localStorage.removeItem(UKEY);
          if (d.avatar) localStorage.setItem(AVKEY, d.avatar); else localStorage.removeItem(AVKEY);
          render();
        })
        .catch(function () {});
      fetch(API_BASE + "/api/messages/unread-count", { headers: { "X-Access-Token": v } })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) { if (d && typeof d.count === "number") { unreadCount = d.count; render(); } })
        .catch(function () {});
      return;
    }
    if (a) {
      fetch(API_BASE + "/api/auth/verify", { headers: { Authorization: "Bearer " + a } })
        .then(function (r) {
          if (r.status === 401) { clearAuth(); render(); return null; }
          return r.ok ? r.json() : null;
        })
        .then(function (d) {
          if (!d || !d.authenticated) return;
          if (d.username) localStorage.setItem(UKEY, d.username);
          localStorage.removeItem(AVKEY);
          render();
        })
        .catch(function () {});
    }
  }

  render();
  refresh();
  document.addEventListener("site-header-ready", render);

  if (localStorage.getItem(VKEY) && !document.getElementById("pets-widget-js")) {
    var pw = document.createElement("script");
    pw.id = "pets-widget-js";
    pw.src = "/pets-widget.js";
    pw.defer = true;
    document.body.appendChild(pw);
  }
})();
