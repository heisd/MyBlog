<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import { startPage } from "./user.js";
import SiteHeader from "../components/SiteHeader.vue";
import SiteFooter from "../components/SiteFooter.vue";

let stop = () => {};
onMounted(() => {
  stop = startPage() || (() => {});
});
onBeforeUnmount(() => stop());
</script>

<template>
  <SiteHeader />

  <main class="wrap interior-page">
    <section class="panel" id="auth-gate" hidden>
      <h2>请先登录账号</h2>
      <p class="msg">查看用户主页需要先登录。</p>
      <div class="form-actions">
        <a class="button button-primary" href="/welcome">去登录 / 注册 →</a>
        <a class="button button-secondary" href="/">返回首页</a>
      </div>
    </section>

    <div class="loading" id="checking">正在确认登录状态…</div>

    <div id="profile-main" hidden>
      <section class="panel" id="profile-hero-panel"></section>
      <h2 class="sec-title" id="posts-title">TA 发布的文章</h2>
      <div id="posts"></div>
    </div>
  </main>
  <SiteFooter />
</template>

<style>
:root {
      --bg: #f4efe7; --paper: rgba(255,253,247,0.92); --card: #fffdf8; --ink: #1f1f1f;
      --muted: #6b625b; --accent: #cc6a2d; --accent-dark: #8e4317; --line: #e5dbcf;
      --danger: #b91c1c; --shadow: 0 22px 50px rgba(68,48,30,0.08);
    }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: var(--font-body); color: var(--ink); min-height: 100vh;
      background: radial-gradient(circle at top left, color-mix(in srgb, var(--accent) 14%, transparent), transparent 22%),
        radial-gradient(circle at bottom right, rgba(142,67,23,0.08), transparent 24%),
        linear-gradient(180deg, #f8f4ed 0%, var(--bg) 100%); }
    .topbar { position: sticky; top: 0; z-index: 20; backdrop-filter: blur(12px);
      background: rgba(248,244,237,0.78); border-bottom: 1px solid rgba(229,219,207,0.9); }
    .topbar-inner { max-width: 1000px; margin: 0 auto; padding: 18px 24px; display: flex;
      align-items: center; justify-content: space-between; gap: 18px; flex-wrap: wrap; }
    .brand { font-weight: 700; color: var(--accent-dark); text-decoration: none; letter-spacing: 0.08em; text-transform: uppercase; font-size: 0.95rem; }
    .nav { display: flex; gap: 16px; flex-wrap: wrap; }
    .nav a { color: var(--muted); text-decoration: none; font-size: 0.96rem; font-weight: 700; }
    .nav a:hover { color: var(--accent-dark); }
    .wrap { max-width: 1000px; margin: 0 auto; padding: 40px 24px 80px; }
    .panel { background: var(--card); border: 1px solid var(--line); border-radius: 20px;
      box-shadow: var(--shadow); padding: 22px 24px; margin-bottom: 20px; }
    .button { display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      padding: 12px 20px; border-radius: 999px; border: none; cursor: pointer; font: inherit; font-weight: 700;
      text-decoration: none; color: var(--ink); transition: transform 180ms ease; }
    .button-primary { background: linear-gradient(120deg,#cc6a2d,#e0883f,#8e4317,#cc6a2d); background-size: 300% 100%; color: #fff; animation: btn-flow 6s ease infinite; }
    .button-secondary { background: rgba(255,255,255,0.85); border: 1px solid var(--line); }
    .button:hover { transform: translateY(-1px); }
    @keyframes btn-flow { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }
    .msg { min-height: 18px; font-size: 0.9rem; line-height: 1.6; color: var(--muted); }
    .form-actions { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }

    .profile-hero { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; }
    .avatar-lg { width: 92px; height: 92px; border-radius: 50%; object-fit: cover; border: 1px solid var(--line); background: #f0ddc8; flex: none; }
    .pname { font-size: 1.7rem; font-weight: 800; color: var(--accent-dark); margin: 0; line-height: 1.1; }
    .pmeta { color: var(--muted); font-size: 0.9rem; margin: 6px 0 0; }
    .pbio { margin: 12px 0 0; color: var(--ink); line-height: 1.8; white-space: pre-wrap; word-break: break-word; }
    .stat-row { display: grid; grid-template-columns: repeat(5,minmax(0,1fr)); max-width: 510px; gap: 6px; margin: 12px 0 0; }
    .stat { display: inline-flex; flex-direction: column; align-items: center; min-width: 0; padding: 12px 2px; overflow-wrap: anywhere;
      background: color-mix(in srgb, var(--accent) 8%, transparent); border: 1px solid var(--line); border-radius: 12px; }
    a.stat { text-decoration: none; }
    a.stat:hover { border-color: var(--accent); }
    a.stat span::after { content: " ↗"; }
    .stat b { font-size: 1.25rem; color: var(--accent-dark); line-height: 1; }
    .stat span { font-size: 0.78rem; color: var(--muted); margin-top: 4px; }

    .sec-title { font-size: 1.2rem; margin: 6px 2px 14px; color: var(--accent-dark); }
    .post-card { background: var(--card); border: 1px solid var(--line); border-radius: 18px;
      box-shadow: var(--shadow); padding: 18px 20px; margin-bottom: 14px; cursor: pointer; transition: transform 180ms ease, box-shadow 180ms ease; }
    .post-card:hover { transform: translateY(-3px); box-shadow: 0 24px 48px rgba(68,48,30,0.14); }
    .post-card h3 { margin: 0 0 8px; font-size: 1.2rem; line-height: 1.3; }
    .post-meta { font-size: 0.84rem; color: var(--muted); display: flex; gap: 12px; flex-wrap: wrap; align-items: center; margin-bottom: 10px; }
    .post-excerpt { margin: 0; color: var(--muted); line-height: 1.7; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .badge { display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border-radius: 999px; background: color-mix(in srgb, var(--accent) 12%, transparent); color: var(--accent-dark); font-size: 0.78rem; font-weight: 700; }
    .empty, .error, .loading { background: var(--paper); border: 1px dashed var(--line); border-radius: 18px;
      padding: 30px; color: var(--muted); line-height: 1.8; text-align: center; }
    .error { color: var(--danger); border-color: rgba(185,28,28,0.4); }
    [hidden] { display: none !important; }
    .profile-hero > div { min-width: 0; }
    #profile-hero-panel { background: linear-gradient(125deg, var(--card) 45%, var(--bg)); }
    .avatar-lg { box-shadow: 0 0 0 4px var(--card), 0 0 0 5px var(--line); }
    @media (max-width: 640px) {
      .profile-hero { justify-content: center; text-align: center; }
      .profile-hero > div > div { justify-content: center; }
      .profile-hero .stat-row { margin-inline: auto; gap: 3px; }
      .stat b { font-size: 1rem; }
      #profile-hero-panel { padding: 20px 12px; }
    }
</style>
