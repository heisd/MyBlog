<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import { startPage } from "./messages.js";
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
      <p class="msg">收发私信需要先登录。</p>
      <div class="form-actions">
        <a class="button button-primary" href="/welcome">去登录 / 注册 →</a>
        <a class="button button-secondary" href="/">返回首页</a>
      </div>
    </section>

    <div class="loading" id="checking">正在确认登录状态…</div>

    <div id="dm-main" hidden>
      <h1>私信</h1>
      <p class="lead">与互相关注的朋友一对一交流。</p>
      <div class="dm-layout">
        <aside class="conv-list" id="conv-list"></aside>
        <section class="thread" id="thread">
          <div class="placeholder" id="thread-placeholder">选择会话查看消息，或前往用户主页发起私信。</div>
        </section>
      </div>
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
    .wrap { max-width: 1000px; margin: 0 auto; padding: 30px 24px 60px; }
    .panel { background: var(--card); border: 1px solid var(--line); border-radius: 20px; box-shadow: var(--shadow); padding: 22px 24px; margin-bottom: 20px; }
    .button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 11px 18px; border-radius: 999px; border: none; cursor: pointer; font: inherit; font-weight: 700; text-decoration: none; color: var(--ink); transition: transform 180ms ease; }
    .button-primary { background: linear-gradient(120deg,#cc6a2d,#e0883f,#8e4317,#cc6a2d); background-size: 300% 100%; color: #fff; }
    .button-secondary { background: rgba(255,255,255,0.85); border: 1px solid var(--line); }
    .button:hover { transform: translateY(-1px); }
    .button:disabled { opacity: 0.55; cursor: not-allowed; }
    .msg { min-height: 18px; font-size: 0.9rem; line-height: 1.6; color: var(--muted); }
    .form-actions { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }

    h1 { margin: 0 0 4px; font-size: clamp(1.8rem,4vw,2.5rem); }
    .lead { color: var(--muted); margin: 0 0 18px; }

    .dm-layout { display: grid; grid-template-columns: minmax(240px, 32%) minmax(0, 1fr); gap: 16px; align-items: start; }
    @media (max-width: 760px) { .dm-layout { grid-template-columns: 1fr; } }

    .conv-list { background: var(--card); border: 1px solid var(--line); border-radius: 18px; box-shadow: var(--shadow); overflow: hidden; max-height: 70vh; overflow-y: auto; }
    .conv { display: flex; gap: 10px; align-items: center; padding: 12px 14px; border-bottom: 1px solid var(--line); cursor: pointer; transition: background 140ms ease; }
    .conv:last-child { border-bottom: none; }
    .conv:hover { background: color-mix(in srgb, var(--accent) 6%, transparent); }
    .conv.active { background: color-mix(in srgb, var(--accent) 12%, transparent); }
    .conv .ci { flex: 1; min-width: 0; }
    .conv .cname { font-weight: 700; color: var(--ink); display: flex; justify-content: space-between; gap: 6px; }
    .conv .cname .t { font-size: 0.74rem; color: var(--muted); font-weight: 400; white-space: nowrap; }
    .conv .clast { color: var(--muted); font-size: 0.85rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .unread-dot { background: var(--accent-btn); color: #fff; border-radius: 999px; font-size: 0.72rem; font-weight: 800; padding: 1px 7px; margin-left: 6px; }

    .avatar { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; border: 1px solid var(--line); background: #f0ddc8; flex: none; }
    .avatar-sm { width: 30px; height: 30px; }

    .thread { background: var(--card); border: 1px solid var(--line); border-radius: 18px; box-shadow: var(--shadow); display: flex; flex-direction: column; min-height: 60vh; max-height: 74vh; }
    .thread-head { display: flex; align-items: center; gap: 10px; padding: 14px 16px; border-bottom: 1px solid var(--line); }
    .thread-head a { color: var(--accent-dark); font-weight: 800; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; }
    .thread-body { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 10px; background: var(--bg); }
    .bubble { max-width: 78%; padding: 9px 13px; border-radius: 14px; line-height: 1.6; font-size: 0.96rem; white-space: pre-wrap; word-break: break-word; }
    .bubble.them { align-self: flex-start; background: #fff; border: 1px solid var(--line); border-bottom-left-radius: 4px; }
    .bubble.me { align-self: flex-end; background: var(--accent-btn); color: #fff; border-bottom-right-radius: 4px; }
    .bubble .bt { display: block; font-size: 0.7rem; opacity: 0.7; margin-top: 4px; }
    .bubble .bact { cursor: pointer; margin-left: 8px; }
    .bubble .bact:hover { text-decoration: underline; }
    .dm-notice { padding: 14px 16px; border-top: 1px solid var(--line); background: var(--card); color: var(--muted); text-align: center; font-size: 0.9rem; line-height: 1.6; }
    .dm-notice a { color: var(--accent-dark); font-weight: 700; text-decoration: none; }
    .day-sep { align-self: center; margin: 6px 0; padding: 3px 12px; border-radius: 999px; background: rgba(107,98,91,0.12); color: var(--muted); font-size: 0.74rem; }
    .typing-ind { padding: 6px 16px; color: var(--muted); font-size: 0.85rem; font-style: italic; }
    .typing-ind .dots span { animation: blink 1.2s infinite; }
    .typing-ind .dots span:nth-child(2){ animation-delay: 0.2s; } .typing-ind .dots span:nth-child(3){ animation-delay: 0.4s; }
    @keyframes blink { 0%,80%,100%{opacity:0.2} 40%{opacity:1} }
    .thread-foot { display: flex; gap: 8px; padding: 12px; border-top: 1px solid var(--line); background: var(--card); }
    .thread-foot textarea { flex: 1; min-width: 0; padding: 10px 12px; border: 1px solid var(--line); border-radius: 12px; background: var(--card); font: inherit; resize: none; min-height: 44px; max-height: 140px; }
    .thread-foot textarea:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent); }

    .empty, .error, .loading { color: var(--muted); line-height: 1.8; text-align: center; padding: 30px; }
    .error { color: var(--danger); }
    .placeholder { display: flex; align-items: center; justify-content: center; flex: 1; color: var(--muted); text-align: center; padding: 30px; }
    [hidden] { display: none !important; }
    .dm-layout > * { min-width: 0; overflow-wrap: anywhere; }
    .thread { overflow: hidden; }
    .conv .cname { flex-wrap: wrap; }
    .conv .clast { margin-top: 4px; }
    .thread .bubble { flex-shrink: 0; }
    .thread .bubble .bt { font-size: .78rem; opacity: .9; }
    @media (max-width: 760px) {
      .dm-layout { grid-template-columns: minmax(0, 1fr); }
      .conv-list { max-height: 26dvh; }
      .thread { min-height: 45dvh; max-height: 62dvh; }
      .thread:has(#thread-placeholder) { min-height: 160px; }
    }
</style>
