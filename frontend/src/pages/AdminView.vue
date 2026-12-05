<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import { startPage } from "./admin.js";

let stop = () => {};
onMounted(() => {
  stop = startPage() || (() => {});
});
onBeforeUnmount(() => stop());
</script>

<template>
  <main class="wrap">
    <div class="topbar">
      <div>
        <h1>项目后台管理</h1>
        <p class="message" id="message">已进入后台，可以开始管理项目。</p>
      </div>
      <div class="topbar-actions">
        <a href="/projects">查看前台项目</a>
        <button class="secondary" type="button" id="logout-button">退出登录</button>
      </div>
    </div>

    <section class="panel new-article">
      <div class="na-text">
        <h2>写文章</h2>
        <p>点击进入全屏编辑器：左侧写正文、右侧实时预览，其余设置在右侧侧边栏。</p>
      </div>
      <a class="btn-link primary" href="/editor">＋ 新建文章</a>
    </section>

    <section class="panel">
      <div class="panel-head">
        <h2>现有项目</h2>
      </div>
      <div class="admin-filters" id="admin-filters" style="display:none;">
        <div class="afilter" id="status-filter"><span class="label">状态</span></div>
        <div class="afilter" id="tag-filter"><span class="label">标签</span></div>
      </div>
      <div id="project-list" class="project-list">
        <div class="project-card"><p>正在加载项目...</p></div>
      </div>
    </section>

    <section class="panel">
      <h2>会员管理 / 注册审批</h2>
      <p class="hint">注册需审批：用户用注册邮箱发邮件申请后，在此输入其邮箱放行。「仅放行注册」建普通账号（可浏览，不含会员权益）；「添加为会员」同时开通会员。会员（订阅制 · 按月）可看私有 GitHub 链接、用 AI 助手。点「+1 个月」续费，「取消会员」仅取消资格（保留账号），「删除」彻底移除账号。仅支持 Gmail / Outlook / QQ / 163 邮箱。</p>
      <div class="visitor-add">
        <input type="email" id="visitor-add-email" placeholder="输入申请人邮箱" autocomplete="off" />
        <button type="button" class="secondary" id="visitor-approve-btn">仅放行注册</button>
        <select id="visitor-add-months" aria-label="会员月数">
          <option value="1">1 个月</option>
          <option value="3">3 个月</option>
          <option value="6">6 个月</option>
          <option value="12">12 个月</option>
        </select>
        <button type="button" class="primary" id="visitor-add-btn">添加为会员</button>
      </div>
      <p class="hint" style="margin:6px 0 14px;">放行/添加的邮箱若尚未注册，会先建立一个「待认领」账号；本人用该邮箱在登录页设置密码后即可登录（会员有效期保留）。</p>
      <div id="visitor-list" class="project-list">
        <div class="project-card"><p>正在加载…</p></div>
      </div>
    </section>
  </main>
</template>

<style>
:root {
      --bg: #eef2f7;
      --card: #ffffff;
      --ink: #18212f;
      --muted: #64748b;
      --line: #dbe3ef;
      --accent: #166534;
      --danger: #b91c1c;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "Segoe UI", Arial, sans-serif;
      background: linear-gradient(180deg, #f8fafc 0%, var(--bg) 100%);
      color: var(--ink);
    }
    .wrap {
      max-width: 1180px;
      margin: 0 auto;
      padding: 28px 24px 60px;
    }
    .topbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      margin-bottom: 24px;
      flex-wrap: wrap;
    }
    .topbar-actions {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .topbar a {
      color: var(--muted);
      text-decoration: none;
      font-weight: 700;
    }
    .panel {
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 22px;
      padding: 24px;
      box-shadow: 0 18px 36px rgba(15, 23, 42, 0.05);
    }
    .panel + .panel { margin-top: 22px; }
    h1, h2 { margin-top: 0; }
    .panel-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
      margin-bottom: 14px;
    }
    .panel-head h2 { margin: 0; }
    button {
      position: relative;
      overflow: hidden;
      border: none;
      border-radius: 999px;
      padding: 12px 18px;
      font: inherit;
      font-weight: 700;
      cursor: pointer;
      transition: transform 150ms ease, box-shadow 150ms ease, filter 150ms ease, background-color 150ms ease;
      will-change: transform;
    }
    button:hover {
      transform: translateY(-1px);
      box-shadow: 0 8px 18px rgba(15, 23, 42, 0.14);
      filter: brightness(1.05);
    }
    button:active {
      transform: translateY(0) scale(0.96);
      box-shadow: none;
      filter: brightness(0.97);
    }
    button:focus-visible {
      outline: 3px solid rgba(22, 101, 52, 0.4);
      outline-offset: 2px;
    }
    .btn-link {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      text-decoration: none;
      border-radius: 999px;
      padding: 12px 20px;
      font-weight: 700;
      transition: transform 150ms ease, box-shadow 150ms ease, filter 150ms ease;
    }
    .btn-link:hover { transform: translateY(-1px); box-shadow: 0 10px 24px rgba(22, 101, 52, 0.4); }
    .btn-link:active { transform: translateY(0) scale(0.97); }
    @media (prefers-reduced-motion: reduce) {
      button { transition: background-color 150ms ease; }
      button:hover, button:active { transform: none; }
      .primary { animation: none; }
      .ripple { display: none; }
    }
    .primary {
      background: linear-gradient(120deg, #166534, #1f8a4c, #0f4429, #166534);
      background-size: 300% 100%;
      color: white;
      animation: btn-flow 6s ease infinite;
    }
    .primary:hover {
      box-shadow: 0 10px 24px rgba(22, 101, 52, 0.4);
      animation-duration: 2.2s;
    }
    .secondary {
      background: #e2e8f0;
      color: var(--ink);
    }
    .danger {
      background: var(--danger);
      color: white;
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
    .secondary .ripple { background: rgba(15, 23, 42, 0.14); }
    @keyframes ripple-anim { to { transform: scale(4); opacity: 0; } }
    .message {
      min-height: 24px;
      color: var(--muted);
    }
    .hint {
      margin: -4px 0 0;
      color: var(--muted);
      font-size: 0.92rem;
      line-height: 1.6;
    }
    .new-article {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }
    .new-article .na-text h2 { margin: 0 0 4px; }
    .new-article .na-text p { margin: 0; color: var(--muted); line-height: 1.6; }
    .project-list {
      display: grid;
      gap: 14px;
    }
    .project-card {
      border: 1px solid var(--line);
      border-radius: 18px;
      padding: 18px;
      display: grid;
      gap: 10px;
      animation: pcard-in 360ms ease backwards;
      transition: box-shadow 180ms ease, border-color 180ms ease;
    }
    .project-card h3 { margin: 0; }
    .project-card p { margin: 0; color: var(--muted); line-height: 1.7; }
    .meta-row {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      color: var(--muted);
      font-size: 0.92rem;
    }
    .meta-pill {
      display: inline-flex;
      align-items: center;
      padding: 5px 10px;
      border-radius: 999px;
      background: #eff6ff;
      color: #1d4ed8;
      font-weight: 700;
    }
    .project-card .card-actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    .project-card .card-actions button,
    .project-card .card-actions a {
      padding: 10px 14px;
      border-radius: 10px;
      font-weight: 700;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
    }
    @keyframes pcard-in {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: none; }
    }
    .project-card.pinned {
      border-color: rgba(22, 101, 52, 0.5);
      box-shadow: inset 4px 0 0 var(--accent), 0 18px 36px rgba(15, 23, 42, 0.05);
    }
    .badge {
      display: inline-flex;
      align-items: center;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 800;
      letter-spacing: 0.02em;
    }
    .badge-pin { background: #fde9d3; color: #b45309; }
    .badge-draft { background: #e2e8f0; color: #475569; }
    .badge-pub { background: #dcfce7; color: #166534; }
    .card-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .ctag {
      display: inline-flex;
      padding: 3px 10px;
      border-radius: 999px;
      background: #eef2f7;
      color: var(--accent);
      font-size: 0.78rem;
      font-weight: 700;
    }
    .admin-filters {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 16px;
    }
    .afilter {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    .afilter .label { color: var(--muted); font-size: 0.85rem; }
    .afilter button {
      border: 1px solid var(--line);
      background: #fff;
      color: var(--muted);
      border-radius: 999px;
      padding: 6px 14px;
      font: inherit;
      font-weight: 700;
      font-size: 0.85rem;
      cursor: pointer;
      transition: transform 150ms ease, border-color 150ms ease, color 150ms ease, background-color 150ms ease;
    }
    .afilter button:hover { border-color: var(--accent); color: var(--accent); transform: translateY(-1px); }
    .afilter button.active { background: var(--accent); color: #fff; border-color: var(--accent); }
    .visitor-add {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      align-items: center;
      margin: 4px 0 2px;
    }
    .visitor-add input[type="email"] {
      flex: 1 1 240px;
      min-width: 0;
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 12px 14px;
      font: inherit;
      background: #fbfdff;
    }
    .visitor-add select {
      flex: 0 0 auto;
      border: 1px solid var(--line);
      border-radius: 12px;
      padding: 12px 14px;
      font: inherit;
      background: #fbfdff;
    }
</style>
