/* 全站浮动宠物挂件：仅登录的普通账号显示，出现在每个页面左下角，点击进入宠物页。 */
(function () {
  "use strict";
  var API_BASE =
    location.hostname === "localhost" ||
    location.hostname === "127.0.0.1" ||
    location.hostname.endsWith(".onrender.com")
      ? ""
      : "https://myblogbackend-njns.onrender.com";
  var FEED_COOLDOWN_MS = 30 * 60 * 1000;
  var v = localStorage.getItem("visitorAccessToken");
  if (!v) return; // 仅登录普通账号（管理员无宠物）
  if (document.querySelector(".pet-fab")) return; // 防重复注入
  function feedReady(p) { return !p.lastFedAt || (Date.now() - new Date(p.lastFedAt).getTime() >= FEED_COOLDOWN_MS); }

  function petArt(sp) {
    var C = { st: "#2f6fb0", esp: "#1f9e8f", linux: "#33333d", arm: "#7a52c7", sensor: "#cc6a2d", robotarm: "#4d5b66" };
    var c = C[sp] || C.st;
    var eyes = '<circle cx="41" cy="50" r="6" fill="#fff"/><circle cx="59" cy="50" r="6" fill="#fff"/><circle cx="41.5" cy="51" r="2.6" fill="#15161a"/><circle cx="59.5" cy="51" r="2.6" fill="#15161a"/>';
    var smile = '<path d="M43 62 Q50 68 57 62" stroke="#15161a" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    var inner = "";
    if (sp === "esp") {
      var bot = ""; for (var x = 28; x <= 68; x += 8) bot += '<rect x="' + x + '" y="78" width="5" height="6" rx="1" fill="#caa23f"/>';
      inner = '<g stroke="' + c + '" stroke-width="2.6" fill="none" stroke-linecap="round"><path d="M32 24 Q50 14 68 24"/><path d="M38 28 Q50 21 62 28"/></g><circle cx="50" cy="31" r="2" fill="' + c + '"/>'
        + bot + '<rect x="24" y="32" width="52" height="48" rx="12" fill="' + c + '"/>'
        + '<rect x="57" y="38" width="13" height="15" rx="2" fill="#15161a" opacity="0.16"/>' + eyes + smile;
    } else if (sp === "linux") {
      inner = '<rect x="18" y="26" width="64" height="52" rx="11" fill="' + c + '"/>'
        + '<rect x="18" y="26" width="64" height="14" rx="11" fill="#000" opacity="0.28"/>'
        + '<circle cx="28" cy="33" r="2.3" fill="#ff5f56"/><circle cx="36" cy="33" r="2.3" fill="#ffbd2e"/><circle cx="44" cy="33" r="2.3" fill="#27c93f"/>'
        + '<text x="33" y="64" text-anchor="middle" font-family="ui-monospace,Menlo,Consolas,monospace" font-weight="800" font-size="20" fill="#7CFC9B">&gt;_</text>'
        + '<rect x="60" y="50" width="9" height="15" fill="#7CFC9B" opacity="0.9"/>';
    } else if (sp === "arm") {
      inner = '<polygon points="50,16 82,34 82,66 50,84 18,66 18,34" fill="' + c + '"/>'
        + '<polygon points="50,16 82,34 82,66 50,84 18,66 18,34" fill="none" stroke="#fff" stroke-width="1.5" opacity="0.22"/>'
        + eyes + '<g fill="none" stroke="#fff" stroke-width="2.2" opacity="0.95"><circle cx="50" cy="65" r="7"/><circle cx="50" cy="65" r="2.6"/></g>';
    } else if (sp === "sensor") {
      inner = '<line x1="50" y1="26" x2="50" y2="13" stroke="' + c + '" stroke-width="3"/><circle cx="50" cy="11" r="3.6" fill="' + c + '"/>'
        + '<circle cx="50" cy="57" r="30" fill="' + c + '"/>'
        + '<circle cx="50" cy="57" r="16" fill="#fff"/><circle cx="50" cy="57" r="10" fill="' + c + '"/><circle cx="50" cy="57" r="4" fill="#15161a"/><circle cx="54" cy="52" r="1.8" fill="#fff"/>';
    } else if (sp === "robotarm") {
      inner = '<g stroke="' + c + '" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline points="50,60 38,44 56,28"/></g>'
        + '<g stroke="' + c + '" stroke-width="4.5" fill="none" stroke-linecap="round"><line x1="56" y1="28" x2="66" y2="20"/><line x1="56" y1="28" x2="68" y2="31"/></g>'
        + '<circle cx="50" cy="60" r="5" fill="#e8b73a"/><circle cx="38" cy="44" r="4.5" fill="#e8b73a"/><circle cx="56" cy="28" r="3.5" fill="#e8b73a"/>'
        + '<rect x="26" y="62" width="48" height="24" rx="7" fill="' + c + '"/>'
        + '<rect x="22" y="84" width="56" height="6" rx="3" fill="#3a454e"/>'
        + '<circle cx="44" cy="73" r="5.5" fill="#fff"/><circle cx="56" cy="73" r="5.5" fill="#fff"/><circle cx="44.5" cy="74" r="2.4" fill="#15161a"/><circle cx="56.5" cy="74" r="2.4" fill="#15161a"/>'
        + '<path d="M45 81 Q50 86 55 81" stroke="#15161a" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    } else {
      var legs = ""; [34, 50, 66].forEach(function (y) { legs += '<rect x="12" y="' + y + '" width="9" height="6" rx="1.5" fill="#caa23f"/><rect x="79" y="' + y + '" width="9" height="6" rx="1.5" fill="#caa23f"/>'; });
      inner = legs + '<rect x="22" y="22" width="56" height="56" rx="13" fill="' + c + '"/>'
        + '<path d="M44 22 a6 6 0 0 0 12 0" fill="#15161a" opacity="0.22"/>'
        + '<text x="50" y="40" text-anchor="middle" font-family="Georgia,serif" font-weight="800" font-size="12" fill="#fff">ST</text>'
        + eyes + smile;
    }
    return '<svg viewBox="0 0 100 100" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">' + inner + "</svg>";
  }
  function esc(t) { return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  var style = document.createElement("style");
  style.textContent =
    ".pet-fab{position:fixed;left:max(16px,env(safe-area-inset-left));bottom:max(18px,env(safe-area-inset-bottom));z-index:47;width:56px;height:56px;border-radius:50%;background:var(--glass-popover,rgba(255,253,249,.94));backdrop-filter:var(--glass-blur,blur(20px) saturate(180%));-webkit-backdrop-filter:var(--glass-blur,blur(20px) saturate(180%));border:1px solid var(--line,#e5dbcf);box-shadow:var(--glass-highlight,inset 0 1px 0 rgba(255,255,255,.75)),var(--shadow-lg,0 12px 28px rgba(0,0,0,.18));display:flex;align-items:center;justify-content:center;text-decoration:none;transition:transform .18s var(--ease-apple,ease)}" +
    ".pet-fab:hover{transform:translateY(-3px) scale(1.04)}" +
    ".pet-fab .pet-fab-art{width:44px;height:44px;display:block;animation:pet-fab-bob 2.6s ease-in-out infinite}" +
    ".pet-fab:hover .pet-fab-art{animation:pet-fab-wiggle .5s ease}" +
    "@keyframes pet-fab-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}" +
    "@keyframes pet-fab-wiggle{0%,100%{transform:rotate(0)}25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}" +
    ".pet-fab .pet-fab-paw{font-size:24px}" +
    ".pet-fab .pet-fab-badge{position:absolute;top:-4px;right:-4px;background:var(--accent-btn,#9a4516);color:#fff;border-radius:999px;font:700 11px var(--font-body,sans-serif);padding:1px 6px;box-shadow:var(--shadow-sm)}" +
    ".pet-fab .pet-fab-label{position:absolute;left:64px;bottom:14px;white-space:nowrap;background:var(--glass-popover,#1d1c1a);backdrop-filter:var(--glass-blur,blur(16px));border:1px solid var(--line);color:var(--ink,#1d1c1a);font:650 12px var(--font-body,sans-serif);padding:6px 11px;border-radius:10px;box-shadow:var(--shadow);opacity:0;transform:translateX(-6px);transition:opacity .15s ease,transform .15s ease;pointer-events:none}" +
    ".pet-fab:hover .pet-fab-label{opacity:1;transform:none}" +
    ".pet-fab-cry{position:absolute;left:50%;bottom:100%;transform:translateX(-50%);margin-bottom:8px;background:var(--accent-btn,#9a4516);color:#fff;font:700 12px var(--font-body,sans-serif);padding:5px 10px;border-radius:10px;white-space:nowrap;box-shadow:var(--shadow);animation:pet-cry 1.4s ease-in-out infinite}" +
    '.pet-fab-cry::after{content:"";position:absolute;top:100%;left:50%;transform:translateX(-50%);border:5px solid transparent;border-top-color:var(--accent-btn,#9a4516)}' +
    "@keyframes pet-cry{0%,100%{transform:translateX(-50%) translateY(0)}50%{transform:translateX(-50%) translateY(-3px)}}" +
    ".pet-fab-sad{position:absolute;left:50%;bottom:100%;transform:translateX(-50%);margin-bottom:8px;background:#3a6ea5;color:#fff;font:700 12px var(--font-body,sans-serif);padding:5px 10px;border-radius:10px;white-space:nowrap;box-shadow:var(--shadow);animation:pet-cry 1.6s ease-in-out infinite}" +
    '.pet-fab-sad::after{content:"";position:absolute;top:100%;left:50%;transform:translateX(-50%);border:5px solid transparent;border-top-color:#3a6ea5}' +
    ".pet-fab.sad .pet-fab-art{animation:pet-fab-sadsway 2.8s ease-in-out infinite}" +
    "@keyframes pet-fab-sadsway{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(2px) rotate(3deg)}}" +
    "@media (prefers-reduced-motion: reduce){.pet-fab{transition:none}.pet-fab .pet-fab-art{animation:none}.pet-fab-cry,.pet-fab-sad{animation:none}}";
  document.head.appendChild(style);

  function showCry(el) {
    if (!el || el.querySelector(".pet-fab-cry")) return;
    var c = document.createElement("span");
    c.className = "pet-fab-cry";
    c.textContent = "🍚 我饿了";
    el.appendChild(c);
  }
  function showSad(el) {
    if (!el || el.querySelector(".pet-fab-sad")) return;
    el.classList.add("sad");
    var s = document.createElement("span");
    s.className = "pet-fab-sad";
    s.textContent = "😢 想你了…";
    el.appendChild(s);
  }
  function render(pets) {
    if (document.querySelector(".pet-fab")) return;
    var el = document.createElement("a");
    el.className = "pet-fab";
    el.href = "/pets";
    if (pets && pets.length) {
      var p = pets[0];
      el.innerHTML =
        '<span class="pet-fab-art">' + petArt(p.species) + "</span>" +
        (pets.length > 1 ? '<span class="pet-fab-badge">' + pets.length + "</span>" : "") +
        '<span class="pet-fab-label">Lv.' + p.level + " " + esc(p.name) + " · 我的宠物</span>";
    } else {
      el.classList.add("empty");
      el.innerHTML = '<span class="pet-fab-paw">🐾</span><span class="pet-fab-label">领养一只宠物</span>';
    }
    document.body.appendChild(el);
    // 喂食冷却结束 → 冒「我饿了」提醒（已就绪立刻显示，否则到点再显示）。
    if (pets && pets.length) {
      var p0 = pets[0];
      if (typeof p0.mood === "number" && p0.mood < 25) {
        showSad(el); // 心情很差 → 提醒去安慰
      } else if (feedReady(p0)) {
        showCry(el);
      } else {
        var remain = FEED_COOLDOWN_MS - (Date.now() - new Date(p0.lastFedAt).getTime());
        if (remain > 0 && remain <= FEED_COOLDOWN_MS) setTimeout(function () { showCry(el); }, remain + 500);
      }
    }
  }

  fetch(API_BASE + "/api/pets", { headers: { "X-Access-Token": v } })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) { if (d && !d.needsMigration) render(d.pets || []); })
    .catch(function () {});
})();
