/* 悬浮 AI 助手（会员专享）。登录后在阅读页注入；未登录直接退出。非会员看到开通说明。 */
(function () {
  "use strict";
  const API_BASE =
    location.hostname === "localhost" ||
    location.hostname === "127.0.0.1" ||
    location.hostname.endsWith(".onrender.com")
      ? ""
      : "https://myblogbackend-njns.onrender.com";

  function accessHeaders() {
    const headers = {};
    const visitor = localStorage.getItem("visitorAccessToken");
    if (visitor) headers["X-Access-Token"] = visitor;
    const admin = localStorage.getItem("adminToken");
    if (admin) headers["Authorization"] = "Bearer " + admin;
    return headers;
  }

  if (!localStorage.getItem("visitorAccessToken") && !localStorage.getItem("adminToken")) return;
  if (document.querySelector(".ai-shell")) return;

  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const style = document.createElement("style");
  style.textContent = `
    .ai-shell, .ai-shell * { box-sizing: border-box; }
    .ai-shell {
      position: fixed;
      z-index: 60;
      top: 0;
      left: 0;
      width: 100%;
      height: 100dvh;
      pointer-events: none;
      font-family: var(--font-body, Georgia, serif);
      color: var(--ink, #1d1c1a);
    }
    html[data-assistant="off"] .ai-shell { display: none !important; }
    .ai-fab, .ai-panel { pointer-events: auto; }
    .ai-fab {
      position: absolute;
      right: max(16px, env(safe-area-inset-right));
      bottom: max(18px, env(safe-area-inset-bottom));
      width: 54px;
      height: 54px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid var(--line, #e5dbcf);
      background: var(--glass-popover, rgba(255, 253, 249, 0.94));
      backdrop-filter: var(--glass-blur, blur(20px) saturate(180%));
      -webkit-backdrop-filter: var(--glass-blur, blur(20px) saturate(180%));
      color: var(--accent-dark, #8c4115);
      box-shadow: var(--glass-highlight, inset 0 1px 0 rgba(255,255,255,0.75)), var(--shadow-lg, 0 12px 28px rgba(0, 0, 0, 0.16));
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 180ms var(--ease-apple, ease), background-color 180ms ease, color 180ms ease, border-color 180ms ease;
    }
    .ai-fab:hover { transform: translateY(-2px); border-color: var(--accent, #c86428); }
    .ai-fab:active { transform: translateY(0) scale(0.97); }
    .ai-fab[aria-expanded="true"] {
      background: var(--accent-btn, #9a4516);
      border-color: var(--accent-btn, #9a4516);
      color: #fff;
    }
    .ai-fab svg { display: block; }
    .ai-fab .ai-icon-close { display: none; }
    .ai-fab[aria-expanded="true"] .ai-icon-open { display: none; }
    .ai-fab[aria-expanded="true"] .ai-icon-close { display: block; }
    .ai-fab[hidden] { display: none !important; }
    .ai-panel {
      position: absolute;
      right: max(14px, env(safe-area-inset-right));
      top: calc(env(safe-area-inset-top) + 76px);
      bottom: calc(82px + env(safe-area-inset-bottom));
      width: min(408px, calc(100% - 28px));
      display: none;
      flex-direction: column;
      min-height: 0;
      overflow: hidden;
      background: var(--glass-popover, rgba(255, 253, 249, 0.95));
      backdrop-filter: var(--glass-blur, blur(22px) saturate(180%));
      -webkit-backdrop-filter: var(--glass-blur, blur(22px) saturate(180%));
      border: 1px solid var(--line, #e5dbcf);
      border-radius: var(--radius-xl, 24px);
      box-shadow: var(--glass-highlight, inset 0 1px 0 rgba(255,255,255,0.75)), var(--shadow-lg, 0 28px 60px rgba(0, 0, 0, 0.2));
    }
    .ai-panel.open { display: flex; }
    .ai-head {
      flex: none;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      padding: 16px 16px 14px 18px;
      border-bottom: 1px solid var(--line, #e5dbcf);
      background: var(--glass-bg, rgba(255, 253, 249, 0.72));
    }
    .ai-id { min-width: 0; }
    .ai-kicker {
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: var(--accent-dark, #8c4115);
      font-size: 11px;
      font-weight: 700;
    }
    .ai-title {
      margin: 4px 0 0;
      font-size: 1.18rem;
      line-height: 1.18;
      font-weight: 700;
      color: var(--ink, #1d1c1a);
    }
    .ai-sub {
      margin: 4px 0 0;
      color: var(--muted, #635c55);
      font-size: 0.85rem;
      line-height: 1.45;
    }
    .ai-close {
      flex: none;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: 1px solid var(--line, #e5dbcf);
      background: var(--card, #fffdf9);
      color: var(--muted, #635c55);
      cursor: pointer;
      font: inherit;
      font-size: 1.25rem;
      line-height: 1;
      padding: 0;
      transition: color 150ms ease, border-color 150ms ease, background-color 150ms ease;
    }
    .ai-close:hover { color: var(--ink, #1d1c1a); border-color: var(--line-strong, #c8bdb0); background: var(--glass-tint); }
    .ai-bar {
      flex: none;
      display: flex;
      gap: 8px;
      padding: 8px 14px 10px;
      border-bottom: 1px solid var(--line, #e5dbcf);
      background: var(--card, #fffdf9);
    }
    .ai-bar[hidden] { display: none !important; }
    .ai-tool {
      min-height: 32px;
      border: 1px solid var(--line, #e5dbcf);
      background: var(--card, #fffdf9);
      color: var(--accent-dark, #8c4115);
      border-radius: 999px;
      padding: 5px 12px;
      font: inherit;
      font-size: 0.8rem;
      font-weight: 650;
      line-height: 1.2;
      cursor: pointer;
      transition: border-color 150ms ease, background-color 150ms ease, color 150ms ease;
    }
    .ai-tool:hover { border-color: var(--accent, #c86428); background: var(--glass-tint); }
    .ai-tool[aria-pressed="true"] {
      background: var(--accent-btn, #9a4516);
      border-color: var(--accent-btn, #9a4516);
      color: #fff;
    }
    .ai-hist { display: flex; flex-direction: column; gap: 8px; }
    .ai-hist-note {
      margin: 8px 0;
      color: var(--muted, #635c55);
      font-size: 0.9rem;
      line-height: 1.7;
      text-align: center;
    }
    .ai-hist-item {
      display: flex;
      flex-direction: column;
      gap: 2px;
      width: 100%;
      text-align: left;
      border: 1px solid var(--line, #e5dbcf);
      background: var(--card, #fffdf9);
      color: var(--ink, #1d1c1a);
      border-radius: 14px;
      padding: 10px 12px;
      font: inherit;
      cursor: pointer;
    }
    .ai-hist-item:hover { border-color: var(--accent, #c86428); }
    .ai-hist-item.active { border-color: var(--accent, #c86428); background: var(--glass-tint); }
    .ai-hist-item b {
      display: block;
      font-size: 0.92rem;
      font-weight: 700;
      line-height: 1.45;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .ai-hist-item span { color: var(--muted, #635c55); font-size: 0.78rem; }
    .ai-body {
      flex: 1 1 auto;
      min-height: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      -webkit-overflow-scrolling: touch;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      background: color-mix(in srgb, var(--bg, #f4f0e8) 65%, var(--card, #fffdf9));
    }
    .ai-empty, .ai-locked, .ai-status { margin: auto 0; }
    .ai-empty h2, .ai-locked h2 {
      margin: 8px 0 8px;
      font-size: 1.32rem;
      line-height: 1.25;
      font-weight: 700;
      color: var(--ink, #1d1c1a);
    }
    .ai-empty p, .ai-locked p {
      margin: 0;
      color: var(--muted, #635c55);
      line-height: 1.75;
      font-size: 0.95rem;
    }
    .ai-steps {
      list-style: none;
      margin: 16px 0 18px;
      padding: 0;
      display: grid;
      gap: 10px;
    }
    .ai-steps li {
      display: flex;
      gap: 10px;
      align-items: flex-start;
      line-height: 1.5;
      color: var(--ink, #1d1c1a);
    }
    .ai-steps span {
      flex: none;
      width: 22px;
      height: 22px;
      margin-top: 1px;
      border-radius: 50%;
      background: var(--glass-tint, rgba(200, 100, 40, 0.12));
      color: var(--accent-dark, #8c4115);
      font-size: 0.78rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .ai-cta {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 44px;
      padding: 10px 20px;
      border-radius: 999px;
      background: var(--accent-btn, #9a4516);
      color: #fff;
      text-decoration: none;
      font-weight: 700;
      box-shadow: var(--shadow-sm);
    }
    .ai-cta:hover { background: var(--accent-dark, #8c4115); }
    .ai-status {
      text-align: center;
      color: var(--muted, #635c55);
      font-size: 0.92rem;
    }
    .ai-msg {
      max-width: 86%;
      padding: 10px 14px;
      border-radius: 18px;
      line-height: 1.7;
      font-size: 0.95rem;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }
    .ai-msg.user {
      align-self: flex-end;
      background: var(--accent-btn, #9a4516);
      color: #fff;
      border-bottom-right-radius: 6px;
    }
    .ai-msg.bot {
      align-self: flex-start;
      background: var(--card, #fffdf9);
      border: 1px solid var(--line, #e5dbcf);
      color: var(--ink, #1d1c1a);
      border-bottom-left-radius: 6px;
    }
    .ai-msg.ai-md {
      white-space: normal;
      max-width: 100%;
      padding: 12px 14px 10px;
    }
    .ai-md > :first-child { margin-top: 0; }
    .ai-md > :last-child { margin-bottom: 0; }
    .ai-md p { margin: 0 0 0.75em; }
    .ai-md h3, .ai-md h4 {
      margin: 0.15em 0 0.4em;
      line-height: 1.35;
      font-weight: 700;
    }
    .ai-md h3 { font-size: 1.02rem; }
    .ai-md h4 { font-size: 0.98rem; }
    .ai-md ul, .ai-md ol { margin: 0.15em 0 0.75em; padding-left: 1.25em; }
    .ai-md li { margin: 0.28em 0; }
    .ai-md li::marker { color: var(--accent-dark, #8c4115); }
    .ai-md strong { font-weight: 700; }
    .ai-md a { color: var(--accent-dark, #8c4115); font-weight: 700; }
    .ai-md code {
      font-family: var(--mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
      font-size: 0.86em;
      background: var(--glass-tint, rgba(142, 67, 23, 0.08));
      padding: 0.05em 0.35em;
      border-radius: 6px;
    }
    .ai-md pre {
      margin: 0.35em 0 0.75em;
      padding: 10px 12px;
      background: color-mix(in srgb, var(--ink) 6%, var(--bg));
      border: 1px solid var(--line, #e5dbcf);
      border-radius: 12px;
      overflow-x: auto;
      white-space: pre;
      line-height: 1.5;
    }
    .ai-md pre code { background: none; padding: 0; overflow-wrap: normal; word-break: normal; }
    .ai-md blockquote {
      margin: 0.2em 0 0.75em;
      padding-left: 0.75em;
      border-left: 3px solid var(--accent, #c86428);
      color: var(--muted, #635c55);
    }
    .ai-msg.pending {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: var(--muted, #635c55);
    }
    .ai-dots { display: inline-flex; gap: 4px; align-items: center; }
    .ai-dots i {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--accent, #c86428);
      display: block;
      animation: ai-blink 1s ease-in-out infinite;
    }
    .ai-dots i:nth-child(2) { animation-delay: 0.15s; }
    .ai-dots i:nth-child(3) { animation-delay: 0.3s; }
    @keyframes ai-blink {
      0%, 80%, 100% { opacity: 0.25; }
      40% { opacity: 1; }
    }
    .ai-msg.err {
      align-self: stretch;
      max-width: none;
      background: var(--glass-tint, rgba(200, 100, 40, 0.1));
      border: 1px solid var(--line-strong, #e4c2a8);
      border-left: 3px solid var(--accent, #c86428);
      color: var(--ink, #1d1c1a);
      border-radius: 16px;
    }
    .ai-msg.err .ai-kicker { display: block; margin-bottom: 4px; letter-spacing: 0.14em; }
    .ai-msg.err p { margin: 0; }
    .ai-foot {
      flex: none;
      display: flex;
      align-items: flex-end;
      gap: 8px;
      padding: 12px;
      border-top: 1px solid var(--line, #e5dbcf);
      background: var(--card, #fffdf9);
    }
    .ai-foot[hidden] { display: none !important; }
    .ai-foot textarea {
      flex: 1 1 auto;
      min-width: 0;
      resize: none;
      border: 1px solid var(--line, #e5dbcf);
      border-radius: 14px;
      padding: 10px 12px;
      font: inherit;
      font-size: 16px;
      line-height: 1.45;
      height: 46px;
      max-height: 120px;
      overflow: hidden;
      appearance: none;
      -webkit-appearance: none;
      -moz-appearance: textfield;
      scrollbar-width: none;
      background: var(--card, #fffdf9);
      color: var(--ink, #1d1c1a);
    }
    .ai-foot textarea::-webkit-inner-spin-button,
    .ai-foot textarea::-webkit-outer-spin-button {
      -webkit-appearance: none;
      appearance: none;
      margin: 0;
      display: none;
    }
    .ai-foot textarea::-webkit-scrollbar,
    .ai-foot textarea::-webkit-scrollbar-button {
      display: none;
      width: 0;
      height: 0;
    }
    .ai-foot textarea:focus {
      outline: none;
      border-color: var(--accent, #c86428);
      box-shadow: var(--focus-ring, 0 0 0 3px rgba(200, 100, 40, 0.25));
    }
    .ai-send {
      flex: none;
      height: 44px;
      border: none;
      border-radius: 999px;
      padding: 0 18px;
      background: var(--accent-btn, #9a4516);
      color: #fff;
      font: inherit;
      font-weight: 700;
      cursor: pointer;
      transition: background-color 160ms ease, transform 160ms ease;
    }
    .ai-send:hover { background: var(--accent-dark, #8c4115); }
    .ai-send:disabled { opacity: 0.5; cursor: not-allowed; }
    .ai-fab:focus-visible, .ai-close:focus-visible, .ai-send:focus-visible, .ai-cta:focus-visible, .ai-tool:focus-visible, .ai-hist-item:focus-visible, .ai-foot textarea:focus-visible {
      outline: 2.5px solid color-mix(in srgb, var(--accent, #c86428) 65%, transparent);
      outline-offset: 2px;
    }
    .ai-sr {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }
    @media (prefers-reduced-motion: reduce) {
      .ai-fab { transition: none; }
      .ai-dots i { animation: none; opacity: 0.8; }
    }
  `;
  document.head.appendChild(style);

  const shell = document.createElement("div");
  shell.className = "ai-shell";
  shell.innerHTML =
      '<section class="ai-panel" id="ai-panel" role="dialog" aria-modal="false" aria-labelledby="ai-title" aria-hidden="true">' +
      '<div class="ai-head">' +
        '<div class="ai-id">' +
          '<div class="ai-kicker">Heisd.Stark</div>' +
          '<h2 class="ai-title" id="ai-title">AI 助手</h2>' +
          '<p class="ai-sub">机器人、视觉与站内项目</p>' +
        "</div>" +
        '<button class="ai-close" type="button" aria-label="关闭">×</button>' +
      "</div>" +
      '<div class="ai-bar" id="ai-bar" hidden>' +
        '<button class="ai-tool" id="ai-history" type="button" aria-pressed="false" aria-controls="ai-body">历史</button>' +
        '<button class="ai-tool" id="ai-new" type="button">新对话</button>' +
      "</div>" +
      '<div class="ai-body" id="ai-body" aria-live="polite"></div>' +
      '<form class="ai-foot" id="ai-foot">' +
        '<label class="ai-sr" for="ai-input">消息</label>' +
        '<textarea id="ai-input" placeholder="问问这些项目是怎么做的" rows="1" enterkeyhint="send" inputmode="text" autocomplete="off"></textarea>' +
        '<button class="ai-send" type="submit">发送</button>' +
      "</form>" +
    "</section>" +
    '<button class="ai-fab" type="button" aria-label="打开 AI 助手" aria-expanded="false" aria-controls="ai-panel" title="AI 助手">' +
      '<svg class="ai-icon-open" viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">' +
        '<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M7.5 10.5h12.4a2.2 2.2 0 0 1 2.2 2.2v6.2L18.6 16.6H9.7a2.2 2.2 0 0 1-2.2-2.2v-1.7a2.2 2.2 0 0 1 2.2-2.2z"/>' +
        '<path fill="currentColor" d="M22.4 6.1l.55 1.35 1.35.55-1.35.55-.55 1.35-.55-1.35-1.35-.55 1.35-.55z"/>' +
      "</svg>" +
      '<svg class="ai-icon-close" viewBox="0 0 32 32" width="16" height="16" aria-hidden="true">' +
        '<path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M9 9l14 14M23 9L9 23"/>' +
      "</svg>" +
    "</button>";
  document.body.appendChild(shell);

  const panel = shell.querySelector(".ai-panel");
  const fab = shell.querySelector(".ai-fab");
  const body = shell.querySelector("#ai-body");
  const form = shell.querySelector("#ai-foot");
  const input = shell.querySelector("#ai-input");
  const sendBtn = shell.querySelector(".ai-send");
  const sub = shell.querySelector(".ai-sub");
  const tools = shell.querySelector("#ai-bar");
  const historyBtn = shell.querySelector("#ai-history");
  const newBtn = shell.querySelector("#ai-new");

  let isMember = Boolean(localStorage.getItem("adminToken"));
  let memberChecked = false;
  const messages = [];
  let conversationId = null;
  let historyOpen = false;
  let historySeq = 0;
  let busy = false;
  let safeBottom = 0;
  let headerObserver = null;
  let watchedHeader = null;

  function watchHeader(bar) {
    if (bar === watchedHeader) return;
    if (headerObserver) headerObserver.disconnect();
    watchedHeader = bar;
    headerObserver = null;
    if (!bar || typeof ResizeObserver !== "function") return;
    headerObserver = new ResizeObserver(queueLayout);
    headerObserver.observe(bar);
  }

  function readSafeBottom() {
    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;bottom:0;padding-bottom:env(safe-area-inset-bottom);visibility:hidden;pointer-events:none;";
    document.body.appendChild(probe);
    safeBottom = parseFloat(getComputedStyle(probe).paddingBottom) || 0;
    probe.remove();
  }

  function layoutAssistant() {
    const vv = window.visualViewport;
    const offsetTop = vv ? vv.offsetTop : 0;
    const offsetLeft = vv ? vv.offsetLeft : 0;
    const height = vv ? vv.height : window.innerHeight;
    const width = vv ? vv.width : window.innerWidth;

    shell.style.top = offsetTop + "px";
    shell.style.left = offsetLeft + "px";
    shell.style.width = width + "px";
    shell.style.height = height + "px";
    shell.style.right = "auto";
    shell.style.bottom = "auto";

    const bar = document.querySelector("[data-site-header], .site-header, .topbar");
    watchHeader(bar);
    let headerBottom = 0;
    if (bar) {
      const rect = bar.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < height * 0.7) headerBottom = rect.bottom;
    }

    const side = 12;
    const fabSize = 56;
    const fabGap = 18;
    const keyboardOpen = Boolean(vv) && window.innerHeight - offsetTop - height > 140 && panel.classList.contains("open");
    fab.hidden = keyboardOpen;
    fab.style.right = side + "px";
    fab.style.bottom = (fabGap + (keyboardOpen ? 0 : safeBottom)) + "px";

    const minPanel = 180;
    let bottomReserve = keyboardOpen ? 10 : fabSize + fabGap + 12 + safeBottom;
    let panelTop = Math.max(8, Math.round(headerBottom + 10));
    if (height - panelTop - bottomReserve < minPanel) {
      const belowHeader = height - panelTop - 8;
      if (belowHeader >= minPanel) {
        bottomReserve = Math.max(8, height - panelTop - minPanel);
      } else {
        panelTop = 8;
        bottomReserve = Math.max(8, height - 8 - minPanel);
      }
    }
    const available = Math.max(0, height - panelTop - bottomReserve);
    const used = Math.min(560, available);
    const top = height - bottomReserve - used;
    panel.style.top = Math.max(0, top) + "px";
    panel.style.bottom = Math.max(0, bottomReserve) + "px";
    panel.style.right = side + "px";
    panel.style.left = "auto";
    panel.style.width = Math.min(400, Math.max(0, width - side * 2)) + "px";
    panel.style.height = "auto";
  }

  let layoutQueued = false;
  function queueLayout() {
    if (layoutQueued) return;
    layoutQueued = true;
    requestAnimationFrame(() => {
      layoutQueued = false;
      layoutAssistant();
    });
  }

  function listen(target, type, fn, opts) {
    let proto = Object.getPrototypeOf(target);
    while (proto) {
      if (typeof proto.addEventListener === "function") {
        proto.addEventListener.call(target, type, fn, opts);
        return;
      }
      proto = Object.getPrototypeOf(proto);
    }
    target.addEventListener(type, fn, opts);
  }

  readSafeBottom();
  layoutAssistant();
  listen(window, "resize", queueLayout);
  if (window.visualViewport) {
    listen(window.visualViewport, "resize", queueLayout);
    listen(window.visualViewport, "scroll", queueLayout);
  }

  function scrollBody() {
    body.scrollTop = body.scrollHeight;
  }

  function mdEl(tag) {
    return document.createElement(tag);
  }

  function safeHref(raw) {
    const url = String(raw || "").trim();
    if (!url || /[\s"'<>\\]/.test(url) || /%5c/i.test(url) || /%2f%2f/i.test(url)) return "";
    if (/^(https?:\/\/|mailto:)/i.test(url)) return url;
    if (url.startsWith("/") && url[1] !== "/" && url[1] !== "\\") return url;
    return "";
  }

  function appendInline(parent, text) {
    const s = String(text);
    let i = 0;
    while (i < s.length) {
      if (s[i] === "`") {
        const end = s.indexOf("`", i + 1);
        if (end > i + 1 && !s.slice(i + 1, end).includes("\n")) {
          parent.appendChild(mdEl("code")).textContent = s.slice(i + 1, end);
          i = end + 1;
          continue;
        }
      }
      if (s.startsWith("**", i) || s.startsWith("__", i)) {
        const marker = s.slice(i, i + 2);
        const end = s.indexOf(marker, i + 2);
        if (end > i + 2 && !s.slice(i + 2, end).includes("\n")) {
          const strong = mdEl("strong");
          appendInline(strong, s.slice(i + 2, end));
          parent.appendChild(strong);
          i = end + 2;
          continue;
        }
      }
      if (s[i] === "[") {
        const close = s.indexOf("]", i + 1);
        if (close > i && s[close + 1] === "(") {
          const end = s.indexOf(")", close + 2);
          const dest = end === -1 ? "" : s.slice(close + 2, end);
          const href = end !== -1 && !/\s/.test(dest) ? safeHref(dest) : "";
          if (href) {
            const link = mdEl("a");
            link.setAttribute("href", href);
            if (/^https?:/i.test(href)) {
              link.setAttribute("target", "_blank");
              link.setAttribute("rel", "noopener noreferrer");
            }
            appendInline(link, s.slice(i + 1, close));
            parent.appendChild(link);
            i = end + 1;
            continue;
          }
        }
      }
      if (s[i] === "*" && s[i + 1] !== "*") {
        const end = s.indexOf("*", i + 1);
        if (end > i + 1 && s[end + 1] !== "*" && !s.slice(i + 1, end).includes("\n")) {
          const em = mdEl("em");
          appendInline(em, s.slice(i + 1, end));
          parent.appendChild(em);
          i = end + 1;
          continue;
        }
      }
      if (s[i] === "_" && s[i + 1] !== "_" && (i === 0 || /[\s(（]/.test(s[i - 1]))) {
        const end = s.indexOf("_", i + 1);
        if (end > i + 1 && s[end + 1] !== "_" && !s.slice(i + 1, end).includes("\n")) {
          const em = mdEl("em");
          appendInline(em, s.slice(i + 1, end));
          parent.appendChild(em);
          i = end + 1;
          continue;
        }
      }
      if (s[i] === "\n") {
        parent.appendChild(mdEl("br"));
        i += 1;
        continue;
      }
      let j = i + 1;
      while (j < s.length && !"\n`*[_".includes(s[j])) j += 1;
      parent.appendChild(document.createTextNode(s.slice(i, j)));
      i = j;
    }
  }

  function parseListLine(line) {
    const tight = /^([ \t]{0,3})([-*+])(\*\*\S.*)$/.exec(line);
    if (tight) return { indent: tight[1].length, ordered: false, text: tight[3] };
    const matched = /^([ \t]*)([-*+]|\d+[.)])([ \t]+)(\S.*)$/.exec(line);
    if (!matched) return null;
    const indent = matched[1].replace(/\t/g, "    ").length;
    if (indent > 12) return null;
    return { indent, ordered: /^\d/.test(matched[2]), text: matched[4] };
  }

  function renderList(items) {
    function build(start) {
      const base = items[start].indent;
      const ordered = items[start].ordered;
      const list = mdEl(ordered ? "ol" : "ul");
      let index = start;
      while (index < items.length && items[index].indent === base && items[index].ordered === ordered) {
        const item = mdEl("li");
        appendInline(item, items[index].text);
        index += 1;
        while (index < items.length && items[index].indent > base) {
          const nested = build(index);
          item.appendChild(nested.node);
          index = nested.next;
        }
        list.appendChild(item);
      }
      return { node: list, next: index };
    }
    const frag = document.createDocumentFragment();
    let index = 0;
    while (index < items.length) {
      const built = build(index);
      frag.appendChild(built.node);
      index = built.next;
    }
    return frag;
  }

  function renderMarkdown(raw) {
    const lines = String(raw || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
    const frag = document.createDocumentFragment();
    let i = 0;
    const headingRe = /^(#{1,6})[ \t]+(.+)$/;
    while (i < lines.length) {
      const line = lines[i];
      if (/^[ \t]*```/.test(line)) {
        const buf = [];
        i += 1;
        while (i < lines.length && !/^[ \t]*```/.test(lines[i])) {
          buf.push(lines[i]);
          i += 1;
        }
        if (i < lines.length) i += 1;
        const pre = mdEl("pre");
        const code = mdEl("code");
        code.textContent = buf.join("\n");
        pre.appendChild(code);
        frag.appendChild(pre);
        continue;
      }
      if (!line.trim()) {
        i += 1;
        continue;
      }
      const heading = headingRe.exec(line);
      if (heading) {
        const node = mdEl(heading[1].length <= 2 ? "h3" : "h4");
        appendInline(node, heading[2]);
        frag.appendChild(node);
        i += 1;
        continue;
      }
      if (/^>[ \t]?/.test(line)) {
        const quote = [];
        while (i < lines.length && /^>[ \t]?/.test(lines[i])) {
          quote.push(lines[i].replace(/^>[ \t]?/, ""));
          i += 1;
        }
        const block = mdEl("blockquote");
        const para = mdEl("p");
        appendInline(para, quote.join("\n"));
        block.appendChild(para);
        frag.appendChild(block);
        continue;
      }
      if (parseListLine(line)) {
        const items = [];
        while (i < lines.length && parseListLine(lines[i])) {
          items.push(parseListLine(lines[i]));
          i += 1;
        }
        frag.appendChild(renderList(items));
        continue;
      }
      const paraLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !parseListLine(lines[i]) &&
        !/^[ \t]*```/.test(lines[i]) &&
        !headingRe.test(lines[i]) &&
        !/^>[ \t]?/.test(lines[i])
      ) {
        paraLines.push(lines[i]);
        i += 1;
      }
      const para = mdEl("p");
      appendInline(para, paraLines.join("\n"));
      frag.appendChild(para);
    }
    if (!frag.childNodes.length) frag.appendChild(document.createTextNode(String(raw || "")));
    return frag;
  }

  function addMsg(role, text) {
    const div = document.createElement("div");
    div.className = "ai-msg " + (role === "user" ? "user" : "bot");
    if (role === "user") div.textContent = text;
    else div.replaceChildren(renderMarkdown(text));
    if (role !== "user") div.classList.add("ai-md");
    body.appendChild(div);
    scrollBody();
    return div;
  }

  function showPending() {
    const div = document.createElement("div");
    div.className = "ai-msg bot pending";
    div.innerHTML = '<span class="ai-dots" aria-hidden="true"><i></i><i></i><i></i></span><span>正在回答</span>';
    body.appendChild(div);
    scrollBody();
    return div;
  }

  function showError(node, text) {
    node.className = "ai-msg err";
    node.setAttribute("role", "alert");
    const kicker = document.createElement("div");
    kicker.className = "ai-kicker";
    kicker.textContent = "暂时无法回答";
    const copy = document.createElement("p");
    copy.textContent = text;
    node.replaceChildren(kicker, copy);
    scrollBody();
  }

  function failureMessage(data) {
    const raw = data && typeof data.message === "string" ? data.message.trim() : "";
    return raw || "AI 助手暂时不可用，请稍后再试。";
  }

  function renderEmpty() {
    const wrap = document.createElement("div");
    wrap.className = "ai-empty";
    wrap.innerHTML =
      '<div class="ai-kicker">Assistant</div>' +
      "<h2>可以问我站里的项目。</h2>" +
      "<p>机器人控制、计算机视觉，以及这些文章里的做法，都可以直接问。回答会尽量短一些。</p>";
    return wrap;
  }

  function showLocked() {
    historySeq += 1;
    historyOpen = false;
    isMember = false;
    sub.textContent = "会员可用";
    panel.classList.add("is-locked");
    if (tools) tools.hidden = true;
    if (historyBtn) historyBtn.setAttribute("aria-pressed", "false");
    form.hidden = true;
    input.disabled = true;
    sendBtn.disabled = true;
    body.innerHTML =
      '<div class="ai-locked">' +
        '<div class="ai-kicker">Membership</div>' +
        "<h2>会员专享</h2>" +
        "<p>AI 助手只对会员和管理员开放。开通后可以询问站里的机器人、视觉与 AI 项目，也可以在站内浏览私有仓库源码。</p>" +
        '<ol class="ai-steps">' +
          "<li><span>1</span>在会员页按方案扫码付款</li>" +
          "<li><span>2</span>付款后点击「我已付款」</li>" +
          "<li><span>3</span>管理员核对到账后开通</li>" +
        "</ol>" +
        '<a class="ai-cta" href="/welcome">去开通会员</a>' +
      "</div>";
  }

  function showReady() {
    panel.classList.remove("is-locked");
    if (tools) tools.hidden = false;
    input.disabled = false;
    sendBtn.disabled = busy;
    if (historyOpen) {
      form.hidden = true;
      sub.textContent = "以往对话";
      return;
    }
    form.hidden = false;
    sub.textContent = "机器人、视觉与站内项目";
    body.querySelectorAll(".ai-status, .ai-locked").forEach((node) => node.remove());
    if (!body.querySelector(".ai-msg, .ai-empty")) {
      if (messages.length) renderChat();
      else body.appendChild(renderEmpty());
    }
  }

  async function ensureMember() {
    if (memberChecked) return isMember;
    memberChecked = true;
    if (localStorage.getItem("adminToken")) {
      isMember = true;
      return true;
    }
    try {
      const res = await fetch(`${API_BASE}/api/access/verify`, { headers: accessHeaders() });
      if (res.ok) {
        const data = await res.json();
        isMember = Boolean(data.member);
      }
    } catch { /* 网络失败时按非会员展示开通说明 */ }
    return isMember;
  }

  function openPanel() {
    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
    fab.setAttribute("aria-expanded", "true");
    fab.setAttribute("aria-label", "关闭 AI 助手");
    layoutAssistant();
    if (!memberChecked && !body.querySelector(".ai-msg, .ai-empty, .ai-locked, .ai-hist")) {
      form.hidden = true;
      body.innerHTML = '<div class="ai-status">正在确认会员状态</div>';
    }
    ensureMember().then((member) => {
      if (!panel.classList.contains("open")) return;
      if (member) showReady();
      else showLocked();
      if (member) input.focus();
    });
  }

  function closePanel() {
    panel.classList.remove("open");
    panel.setAttribute("aria-hidden", "true");
    fab.setAttribute("aria-expanded", "false");
    fab.setAttribute("aria-label", "打开 AI 助手");
    fab.hidden = false;
    layoutAssistant();
  }

  fab.addEventListener("click", () => (panel.classList.contains("open") ? closePanel() : openPanel()));
  panel.querySelector(".ai-close").addEventListener("click", closePanel);
  listen(document, "keydown", (event) => {
    if (event.key === "Escape" && panel.classList.contains("open")) closePanel();
  });

  const routeObserver = new MutationObserver(() => {
    if (document.documentElement.dataset.assistant !== "on") closePanel();
    else queueLayout();
  });
  routeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-assistant"] });

  input.addEventListener("input", () => {
    input.style.height = "46px";
    input.style.height = Math.min(120, input.scrollHeight) + "px";
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  function formatWhen(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleString("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  function historyNote(data, fallback) {
    if (data && data.code === "MIGRATION_REQUIRED") return "对话记录还没准备好。聊天可以继续，但不会保存。";
    return fallback;
  }

  function renderChat() {
    historyOpen = false;
    if (historyBtn) historyBtn.setAttribute("aria-pressed", "false");
    form.hidden = !isMember;
    sub.textContent = "机器人、视觉与站内项目";
    body.replaceChildren();
    if (!messages.length) {
      body.appendChild(renderEmpty());
      return;
    }
    for (const message of messages) addMsg(message.role, message.content);
  }

  function renderHistory(items, note) {
    historyOpen = true;
    if (historyBtn) historyBtn.setAttribute("aria-pressed", "true");
    form.hidden = true;
    sub.textContent = "以往对话";
    body.replaceChildren();
    const wrap = document.createElement("div");
    wrap.className = "ai-hist";
    if (note) {
      const copy = document.createElement("p");
      copy.className = "ai-hist-note";
      copy.textContent = note;
      wrap.appendChild(copy);
    }
    if (!items.length && !note) {
      const copy = document.createElement("p");
      copy.className = "ai-hist-note";
      copy.textContent = "还没有对话。发送一条消息后，会出现在这里。";
      wrap.appendChild(copy);
    }
    for (const item of items) {
      if (!item || typeof item.id !== "string") continue;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "ai-hist-item" + (item.id === conversationId ? " active" : "");
      const title = document.createElement("b");
      title.textContent = item.title || "新对话";
      const when = document.createElement("span");
      when.textContent = formatWhen(item.updatedAt);
      button.append(title, when);
      button.addEventListener("click", () => { openConversation(item.id); });
      wrap.appendChild(button);
    }
    body.appendChild(wrap);
    body.scrollTop = 0;
  }

  async function toggleHistory() {
    if (busy || !isMember) return;
    if (historyOpen) {
      historySeq += 1;
      renderChat();
      return;
    }
    const seq = ++historySeq;
    historyOpen = true;
    if (historyBtn) historyBtn.setAttribute("aria-pressed", "true");
    form.hidden = true;
    sub.textContent = "以往对话";
    body.replaceChildren();
    const status = document.createElement("div");
    status.className = "ai-status";
    status.textContent = "正在读取对话";
    body.appendChild(status);
    try {
      const res = await fetch(`${API_BASE}/api/assistant/conversations`, { headers: accessHeaders() });
      const data = await res.json().catch(() => ({}));
      if (seq !== historySeq || !historyOpen) return;
      if (res.status === 401 && (!data.code || data.code === "ACCESS_REQUIRED")) {
        window.location.href = "/welcome";
        return;
      }
      if (res.status === 403 && data.code === "MEMBER_ONLY") {
        showLocked();
        return;
      }
      if (!res.ok) {
        renderHistory([], historyNote(data, "暂时无法读取对话列表。"));
        return;
      }
      const items = Array.isArray(data.conversations) ? data.conversations : [];
      renderHistory(items, data.code === "MIGRATION_REQUIRED" ? historyNote(data, "") : "");
    } catch {
      if (seq !== historySeq || !historyOpen) return;
      renderHistory([], "网络异常，请稍后再试。");
    }
  }

  async function openConversation(id) {
    if (busy || !isMember || typeof id !== "string") return;
    const seq = ++historySeq;
    body.replaceChildren();
    const status = document.createElement("div");
    status.className = "ai-status";
    status.textContent = "正在打开对话";
    body.appendChild(status);
    try {
      const res = await fetch(`${API_BASE}/api/assistant/conversations/${encodeURIComponent(id)}`, { headers: accessHeaders() });
      const data = await res.json().catch(() => ({}));
      if (seq !== historySeq) return;
      if (res.status === 401 && (!data.code || data.code === "ACCESS_REQUIRED")) {
        window.location.href = "/welcome";
        return;
      }
      if (res.status === 403 && data.code === "MEMBER_ONLY") {
        showLocked();
        return;
      }
      if (!res.ok || !Array.isArray(data.messages)) {
        renderHistory([], historyNote(data, "打不开这则对话。"));
        return;
      }
      messages.splice(0, messages.length, ...data.messages.filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string").map((m) => ({ role: m.role, content: m.content })));
      conversationId = typeof data.id === "string" ? data.id : id;
      renderChat();
      input.focus();
    } catch {
      if (seq !== historySeq) return;
      renderHistory([], "网络异常，请稍后再试。");
    }
  }

  function startNewChat() {
    if (busy || !isMember) return;
    historySeq += 1;
    conversationId = null;
    messages.splice(0, messages.length);
    input.value = "";
    input.style.height = "46px";
    renderChat();
    input.focus();
  }

  historyBtn.addEventListener("click", toggleHistory);
  newBtn.addEventListener("click", startNewChat);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (busy || !isMember) return;
    const text = input.value.trim();
    if (!text) return;
    busy = true;
    sendBtn.disabled = true;
    input.value = "";
    input.style.height = "46px";
    const empty = body.querySelector(".ai-empty");
    if (empty) empty.remove();
    addMsg("user", text);
    messages.push({ role: "user", content: text });
    const thinking = showPending();
    const payload = {
      message: text,
      messages: messages.map((item) => ({ role: item.role, content: item.content })),
    };
    if (conversationId) payload.conversationId = conversationId;
    try {
      const res = await fetch(`${API_BASE}/api/assistant/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...accessHeaders() },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401 && (!data.code || data.code === "ACCESS_REQUIRED")) {
        window.location.href = "/welcome";
        return;
      }
      if (res.status === 403 && data.code === "MEMBER_ONLY") {
        thinking.remove();
        showLocked();
        return;
      }
      if (res.status === 404) {
        conversationId = null;
        messages.splice(0, messages.length);
        renderChat();
        const note = document.createElement("div");
        note.className = "ai-msg err";
        note.setAttribute("role", "alert");
        const kicker = document.createElement("div");
        kicker.className = "ai-kicker";
        kicker.textContent = "暂时无法回答";
        const copy = document.createElement("p");
        copy.textContent = "找不到这则对话。可以新开一条。";
        note.append(kicker, copy);
        body.appendChild(note);
        return;
      }
      if (!res.ok) {
        if (typeof data.conversationId === "string") conversationId = data.conversationId;
        showError(thinking, failureMessage(data));
        return;
      }
      if (typeof data.conversationId === "string") conversationId = data.conversationId;
      const reply = data.reply || "（没有返回内容）";
      thinking.className = "ai-msg bot ai-md";
      thinking.replaceChildren(renderMarkdown(reply));
      messages.push({ role: "assistant", content: data.reply || "" });
    } catch {
      showError(thinking, "网络异常，请稍后再试。");
    } finally {
      busy = false;
      if (isMember) sendBtn.disabled = false;
      scrollBody();
    }
  });

  if (reduceMotion) panel.style.animation = "none";
})();
