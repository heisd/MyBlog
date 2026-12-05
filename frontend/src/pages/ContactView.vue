<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import { startPage } from "./contact.js";

const CONTACT_TITLE = "联系方式 | Heisd.Stark";
const CONTACT_DESCRIPTION = "欢迎就机器人与人工智能方向进行交流。可通过邮件或在线留言联系 Heisd.Stark。";
const previousTitle = document.title;
const descriptionMeta = document.querySelector('meta[name="description"]');
const previousDescription = descriptionMeta ? descriptionMeta.getAttribute("content") : null;

let stop = () => {};
onMounted(() => {
  document.title = CONTACT_TITLE;
  if (descriptionMeta) descriptionMeta.setAttribute("content", CONTACT_DESCRIPTION);
  stop = startPage() || (() => {});
});
onBeforeUnmount(() => {
  document.title = previousTitle;
  if (descriptionMeta && previousDescription !== null) {
    descriptionMeta.setAttribute("content", previousDescription);
  }
  stop();
});
</script>

<template>
  <header class="topbar">
    <div class="topbar-inner">
      <a class="brand" href="/">Heisd.Stark</a>
      <nav class="nav">
        <a href="/">首页</a>
        <a href="/projects">项目归档</a>
        <a href="/forum">论坛</a>
        <a href="/contact">联系方式</a>
        <a href="/admin-login">进入后台</a>
      </nav>
    </div>
  </header>

  <main class="section">
    <div class="section-head">
      <div class="section-kicker">联系方式</div>
      <h1>留言</h1>
      <p class="section-desc">如希望讨论教育人形机器人、AI 辅助开发，或一项具体的项目合作，请在下方留言。提交后，消息将发送至邮箱，并会尽快回复。</p>
    </div>

    <div class="layout">
      <section class="panel">
        <h2>发送消息</h2>
        <p>带 <strong>*</strong> 的为必填项。邮箱选填以便回复。</p>
        <form id="contact-form" novalidate>
          <div class="field">
            <label for="name">你的称呼 <span style="color:var(--accent-dark)">*</span></label>
            <input id="name" name="name" type="text" maxlength="120" autocomplete="name" required>
          </div>
          <div class="field">
            <label for="email">你的邮箱 <span class="hint">（选填以便回复）</span></label>
            <input id="email" name="email" type="email" maxlength="200" autocomplete="email">
          </div>
          <div class="field">
            <label for="message">留言内容 <span style="color:var(--accent-dark)">*</span></label>
            <textarea id="message" name="message" maxlength="5000" required></textarea>
          </div>
          <button class="button" id="submit-btn" type="submit">发送留言</button>
          <div id="status" class="status"></div>
        </form>
      </section>

      <aside class="panel">
        <h2>邮件</h2>
        <p>也可直接发送邮件。</p>
        <ul class="info-list">
          <li>
            <div class="label">邮箱</div>
            <a class="value" href="mailto:2284610019@qq.com">2284610019@qq.com</a>
          </li>
          <li>
            <div class="label">关于</div>
            <div class="value">机器人控制、计算机视觉与 AI 辅助开发方向的学生与创作者。</div>
          </li>
        </ul>
      </aside>
    </div>
  </main>
</template>

<style>
:root {
      --bg: #f4efe7;
      --paper: rgba(255, 253, 247, 0.9);
      --card: #fffdf8;
      --ink: #1f1f1f;
      --muted: #6b625b;
      --accent: #cc6a2d;
      --accent-dark: #8e4317;
      --line: #e5dbcf;
      --shadow: 0 22px 50px rgba(68, 48, 30, 0.08);
    }

    * { box-sizing: border-box; }

    body {
      margin: 0;
      font-family: Georgia, "Times New Roman", serif;
      color: var(--ink);
      background:
        radial-gradient(circle at top left, rgba(204,106,45,0.14), transparent 22%),
        radial-gradient(circle at bottom right, rgba(142,67,23,0.08), transparent 24%),
        linear-gradient(180deg, #f8f4ed 0%, var(--bg) 100%);
      min-height: 100vh;
    }

    .topbar {
      position: sticky;
      top: 0;
      z-index: 20;
      backdrop-filter: blur(12px);
      background: rgba(248, 244, 237, 0.78);
      border-bottom: 1px solid rgba(229, 219, 207, 0.9);
    }

    .topbar-inner {
      max-width: 1160px;
      margin: 0 auto;
      padding: 18px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 18px;
      flex-wrap: wrap;
    }

    .brand {
      font-weight: 700;
      color: var(--accent-dark);
      text-decoration: none;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      font-size: 0.95rem;
    }

    .nav {
      display: flex;
      gap: 16px;
      flex-wrap: wrap;
    }

    .nav a {
      color: var(--muted);
      text-decoration: none;
      font-size: 0.96rem;
      font-weight: 700;
    }

    .nav a:hover {
      color: var(--accent-dark);
    }

    .section {
      max-width: 1160px;
      margin: 0 auto;
      padding: 64px 24px;
    }

    .section-head {
      display: grid;
      gap: 12px;
      margin-bottom: 32px;
    }

    .section-kicker {
      color: var(--accent-dark);
      text-transform: uppercase;
      letter-spacing: 0.16em;
      font-size: 12px;
      font-weight: 700;
    }

    .section h1 {
      margin: 0;
      font-size: clamp(2.2rem, 4vw, 3.4rem);
      line-height: 1.05;
    }

    .section-desc {
      margin: 0;
      color: var(--muted);
      line-height: 1.85;
      max-width: 64ch;
    }

    .layout {
      display: grid;
      grid-template-columns: 1fr 0.85fr;
      gap: 24px;
      align-items: start;
    }

    .panel {
      background: var(--paper);
      border: 1px solid rgba(229, 219, 207, 0.96);
      border-radius: 26px;
      box-shadow: var(--shadow);
      padding: 30px;
    }

    .panel h2 {
      margin: 0 0 8px;
      font-size: 1.3rem;
    }

    .panel p,
    .panel li {
      color: var(--muted);
      line-height: 1.85;
    }

    .field {
      display: grid;
      gap: 8px;
      margin-bottom: 20px;
    }

    .field label {
      font-weight: 700;
      font-size: 0.98rem;
    }

    .field .hint {
      font-size: 0.82rem;
      color: var(--muted);
      font-weight: 400;
    }

    .field input,
    .field textarea {
      width: 100%;
      padding: 13px 15px;
      border: 1px solid var(--line);
      border-radius: 14px;
      background: #fffefb;
      color: var(--ink);
      font-family: inherit;
      font-size: 1rem;
      transition: border-color 160ms ease, box-shadow 160ms ease;
    }

    .field input:focus,
    .field textarea:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(204,106,45,0.14);
    }

    .field textarea {
      min-height: 160px;
      resize: vertical;
      line-height: 1.7;
    }

    .button {
      position: relative;
      overflow: hidden;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 14px 26px;
      border-radius: 999px;
      border: none;
      cursor: pointer;
      font-family: inherit;
      font-weight: 700;
      font-size: 1rem;
      background: linear-gradient(120deg, #cc6a2d, #e0883f, #8e4317, #cc6a2d);
      background-size: 300% 100%;
      color: #fff;
      animation: btn-flow 6s ease infinite;
      transition: transform 200ms ease, box-shadow 200ms ease, opacity 160ms ease, filter 200ms ease;
      will-change: transform;
    }

    .button::after {
      content: "";
      position: absolute;
      top: 0;
      left: -130%;
      width: 60%;
      height: 100%;
      background: linear-gradient(120deg, transparent, rgba(255, 255, 255, 0.5), transparent);
      transform: skewX(-20deg);
      transition: left 600ms ease;
      pointer-events: none;
    }

    .button:hover {
      transform: translateY(-2px) scale(1.02);
      box-shadow: 0 16px 32px rgba(31, 31, 31, 0.18);
      filter: brightness(1.05);
    }

    .button:hover::after {
      left: 140%;
    }

    .button:active {
      transform: translateY(0) scale(0.97);
      box-shadow: 0 6px 14px rgba(31, 31, 31, 0.14);
    }

    .button:focus-visible {
      outline: 3px solid rgba(204, 106, 45, 0.45);
      outline-offset: 3px;
    }

    .button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none;
      box-shadow: none;
      filter: none;
    }

    .button:disabled::after {
      display: none;
    }

    @keyframes btn-flow {
      0% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }

    .ripple {
      position: absolute;
      border-radius: 50%;
      transform: scale(0);
      background: rgba(255, 255, 255, 0.5);
      animation: ripple-anim 600ms linear;
      pointer-events: none;
    }

    @keyframes ripple-anim {
      to { transform: scale(4); opacity: 0; }
    }

    @media (prefers-reduced-motion: reduce) {
      .button,
      .button::after {
        transition: none;
      }
      .button {
        animation: none;
      }
      .button:hover {
        transform: none;
      }
      .button:hover::after {
        left: -130%;
      }
      .ripple {
        display: none;
      }
    }

    .status {
      margin-top: 18px;
      padding: 14px 16px;
      border-radius: 14px;
      line-height: 1.7;
      display: none;
    }

    .status.show { display: block; }

    .status.success {
      background: rgba(72, 145, 73, 0.12);
      border: 1px solid rgba(72, 145, 73, 0.4);
      color: #2f6b30;
    }

    .status.error {
      background: rgba(204, 106, 45, 0.12);
      border: 1px solid rgba(204, 106, 45, 0.4);
      color: var(--accent-dark);
    }

    .status.info {
      background: rgba(204, 106, 45, 0.08);
      border: 1px solid rgba(204, 106, 45, 0.28);
      color: var(--accent-dark);
    }

    .status a {
      color: var(--accent-dark);
      font-weight: 700;
    }

    .info-list {
      margin: 0;
      padding: 0;
      list-style: none;
      display: grid;
      gap: 18px;
    }

    .info-list .label {
      font-size: 0.82rem;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: var(--accent-dark);
      font-weight: 700;
      margin-bottom: 4px;
    }

    .info-list .value {
      color: var(--muted);
      word-break: break-all;
    }

    .info-list a.value {
      color: var(--accent-dark);
      text-decoration: none;
    }

    .info-list a.value:hover { text-decoration: underline; }

    @media (max-width: 880px) {
      .layout { grid-template-columns: 1fr; }
    }
</style>
