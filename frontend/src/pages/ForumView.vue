<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import { startPage } from "./forum.js";

let stop = () => {};
onMounted(() => {
  stop = startPage() || (() => {});
});
onBeforeUnmount(() => stop());
</script>

<template>
  <header class="topbar">
    <div class="topbar-inner">
      <a class="brand" href="/">Heisd.Stark</a>
      <nav class="nav">
        <a href="/">首页</a>
        <a href="/projects">项目归档</a>
        <a href="/forum">论坛</a>
        <a href="/space">我的空间</a>
        <a href="/contact">联系我</a>
        <a href="/admin-login">进入后台</a>
      </nav>
    </div>
  </header>

  <main class="wrap">
    <section class="hero">
      <div>
        <div class="eyebrow">Community Forum</div>
        <h1>论坛</h1>
        <p>这里是有账号用户的交流空间，你可以发表文章、分享笔记，也可以在帖子下参与讨论。请友善交流。</p>
      </div>
      <div class="me" id="me"></div>
    </section>

    <!-- 需要设置用户名（老账号 / 管理员手动开通后本人认领但还没起名）-->
    <section class="panel" id="username-gate" hidden>
      <h2>先给自己起个用户名</h2>
      <p class="msg">用户名是你在论坛里的公开身份，全站唯一，设置后即可发帖和讨论。</p>
      <div class="field">
        <label for="set-username">用户名</label>
        <input type="text" id="set-username" maxlength="20" placeholder="2~20 位中文 / 字母 / 数字 / 下划线" autocomplete="username">
      </div>
      <div class="form-actions">
        <button type="button" class="button button-primary" id="set-username-btn">保存用户名</button>
        <span class="msg" id="set-username-msg"></span>
      </div>
    </section>

    <!-- 未登录：登录门禁（进入论坛需先登录） -->
    <section class="panel" id="auth-gate" hidden>
      <h2>请先登录账号</h2>
      <p class="msg">进入论坛需要先登录。登录后即可浏览帖子、发表文章并参与讨论。</p>
      <div class="form-actions">
        <a class="button button-primary" href="/welcome">去登录 / 注册 →</a>
        <a class="button button-secondary" href="/">返回首页</a>
      </div>
    </section>

    <!-- 确认登录状态前的占位 -->
    <div class="loading" id="checking">正在确认登录状态…</div>

    <div id="forum-main" hidden>
    <!-- 列表视图 -->
    <section id="list-view">
      <div class="toolbar">
        <button type="button" class="button button-primary" id="compose-toggle" hidden>✍ 发表新帖</button>
      </div>

      <section class="panel" id="compose-panel" hidden>
        <h2>发表新帖</h2>
        <div class="field">
          <label for="post-title">标题</label>
          <input type="text" id="post-title" maxlength="120" placeholder="给你的文章 / 话题起个标题">
        </div>
        <div class="field">
          <label for="post-content">正文</label>
          <textarea id="post-content" maxlength="20000" placeholder="在这里写下你的文章或想讨论的内容…"></textarea>
        </div>
        <div class="form-actions">
          <button type="button" class="button button-primary" id="post-submit">发布</button>
          <button type="button" class="button button-ghost" id="compose-cancel">取消</button>
          <span class="msg" id="post-msg"></span>
        </div>
      </section>

      <div id="posts"></div>
    </section>

    <!-- 详情视图 -->
    <section id="detail-view" hidden>
      <div class="toolbar" style="justify-content:flex-start;">
        <button type="button" class="button button-secondary" id="back-btn">← 返回列表</button>
      </div>
      <article class="panel" id="detail-post"></article>

      <section class="panel">
        <h3 class="replies-title" id="replies-title">讨论</h3>
        <div id="replies"></div>

        <div class="field" style="margin-top:18px;">
          <label for="reply-content">写下你的回复</label>
          <textarea id="reply-content" maxlength="5000" placeholder="参与讨论…" style="min-height:110px;"></textarea>
        </div>
        <div class="form-actions">
          <button type="button" class="button button-primary" id="reply-submit">回复</button>
          <span class="msg" id="reply-msg"></span>
        </div>
      </section>
    </section>
    </div><!-- /#forum-main -->
  </main>
</template>

<style>
:root {
      --bg: #f4efe7;
      --paper: rgba(255, 253, 247, 0.92);
      --card: #fffdf8;
      --ink: #1f1f1f;
      --muted: #6b625b;
      --accent: #cc6a2d;
      --accent-dark: #8e4317;
      --line: #e5dbcf;
      --danger: #b91c1c;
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
      position: sticky; top: 0; z-index: 20;
      backdrop-filter: blur(12px);
      background: rgba(248, 244, 237, 0.78);
      border-bottom: 1px solid rgba(229, 219, 207, 0.9);
    }
    .topbar-inner {
      max-width: 1000px; margin: 0 auto; padding: 18px 24px;
      display: flex; align-items: center; justify-content: space-between; gap: 18px; flex-wrap: wrap;
    }
    .brand { font-weight: 700; color: var(--accent-dark); text-decoration: none; letter-spacing: 0.08em; text-transform: uppercase; font-size: 0.95rem; }
    .nav { display: flex; gap: 16px; flex-wrap: wrap; }
    .nav a { color: var(--muted); text-decoration: none; font-size: 0.96rem; font-weight: 700; }
    .nav a:hover { color: var(--accent-dark); }
    .wrap { max-width: 1000px; margin: 0 auto; padding: 40px 24px 80px; }
    .hero {
      background: var(--paper); border: 1px solid rgba(229, 219, 207, 0.96);
      border-radius: 26px; padding: 36px 40px; margin-bottom: 24px; box-shadow: var(--shadow);
      display: flex; align-items: flex-end; justify-content: space-between; gap: 20px; flex-wrap: wrap;
    }
    .eyebrow { letter-spacing: 0.22em; text-transform: uppercase; color: var(--accent-dark); font-size: 12px; font-weight: 700; margin-bottom: 12px; }
    .hero h1 { margin: 0 0 10px; font-size: clamp(2rem, 4vw, 3rem); line-height: 1.05; }
    .hero p { margin: 0; max-width: 60ch; color: var(--muted); line-height: 1.8; }
    .me { color: var(--muted); font-size: 0.9rem; white-space: nowrap; }
    .me b { color: var(--accent-dark); }

    .button {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      padding: 12px 20px; border-radius: 999px; border: none; cursor: pointer;
      font: inherit; font-weight: 700; text-decoration: none; color: var(--ink);
      transition: transform 180ms ease, box-shadow 180ms ease, filter 180ms ease;
    }
    .button:disabled { opacity: 0.55; cursor: not-allowed; }
    .button-primary { background: linear-gradient(120deg, #cc6a2d, #e0883f, #8e4317, #cc6a2d); background-size: 300% 100%; color: #fff; animation: btn-flow 6s ease infinite; }
    .button-primary:not(:disabled):hover { transform: translateY(-2px); box-shadow: 0 14px 30px rgba(204,106,45,0.4); }
    .button-secondary { background: rgba(255,255,255,0.85); border: 1px solid var(--line); }
    .button-secondary:not(:disabled):hover { transform: translateY(-1px); }
    .button-ghost { background: none; padding: 8px 12px; color: var(--muted); font-size: 0.86rem; }
    .button-ghost:hover { color: var(--accent-dark); }
    .button-danger { color: var(--danger); }
    @keyframes btn-flow { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }

    .toolbar { display: flex; justify-content: flex-end; margin-bottom: 18px; }

    .panel {
      background: var(--card); border: 1px solid rgba(229, 219, 207, 0.96);
      border-radius: 20px; box-shadow: var(--shadow); padding: 22px 24px; margin-bottom: 20px;
    }
    .panel h2 { margin: 0 0 14px; font-size: 1.25rem; }
    .field { display: grid; gap: 6px; margin-bottom: 14px; }
    .field label { font-weight: 700; font-size: 0.92rem; }
    .field input, .field textarea {
      width: 100%; padding: 12px 14px; border: 1px solid var(--line); border-radius: 12px;
      background: #fffefb; color: var(--ink); font: inherit; font-size: 1rem; resize: vertical;
      transition: border-color 150ms ease, box-shadow 150ms ease;
    }
    .field textarea { min-height: 160px; line-height: 1.7; }
    .field input:focus, .field textarea:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px rgba(204,106,45,0.14); }
    .form-actions { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
    .msg { min-height: 18px; font-size: 0.9rem; line-height: 1.6; color: var(--muted); }
    .msg.error { color: var(--danger); }
    .msg.success { color: #2f6b30; }

    .post-card {
      background: var(--card); border: 1px solid rgba(229, 219, 207, 0.96);
      border-radius: 18px; box-shadow: var(--shadow); padding: 20px 22px; margin-bottom: 16px;
      cursor: pointer; transition: transform 180ms ease, box-shadow 180ms ease;
      animation: card-in 500ms ease backwards; animation-delay: calc(var(--i,0) * 50ms);
    }
    .post-card:hover { transform: translateY(-3px); box-shadow: 0 24px 48px rgba(68,48,30,0.14); }
    @keyframes card-in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
    .post-card h3 { margin: 0 0 8px; font-size: 1.3rem; line-height: 1.3; }
    .post-meta { font-size: 0.85rem; color: var(--muted); margin-bottom: 10px; display: flex; gap: 12px; flex-wrap: wrap; align-items: center; }
    .post-meta .author { color: var(--accent-dark); font-weight: 700; }
    .post-excerpt { margin: 0; color: var(--muted); line-height: 1.8; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
    .badge { display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border-radius: 999px; background: rgba(204,106,45,0.12); color: var(--accent-dark); font-size: 0.78rem; font-weight: 700; }
    .like-btn {
      display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--line);
      background: #fffefb; color: var(--muted); border-radius: 999px; padding: 4px 12px;
      font: inherit; font-size: 0.82rem; font-weight: 700; cursor: pointer;
      transition: color 150ms ease, border-color 150ms ease, transform 150ms ease, background-color 150ms ease;
    }
    .like-btn:hover { border-color: var(--accent); color: var(--accent-dark); transform: translateY(-1px); }
    .like-btn.liked { background: rgba(204,106,45,0.12); border-color: var(--accent); color: var(--accent-dark); }
    .like-btn .like-ic { font-size: 0.95rem; line-height: 1; }
    .like-btn.liked .like-ic { animation: like-pop 320ms ease; }
    .like-btn:disabled { opacity: 0.6; cursor: default; transform: none; }
    @keyframes like-pop { 0%{transform:scale(1)} 40%{transform:scale(1.4)} 100%{transform:scale(1)} }

    .post-body { white-space: pre-wrap; word-break: break-word; line-height: 1.9; color: var(--ink); font-size: 1.05rem; margin: 0; }
    .md-body { line-height: 1.9; color: var(--ink); font-size: 1.05rem; word-break: break-word; }
    .md-body h1, .md-body h2, .md-body h3 { line-height: 1.3; margin: 1.1em 0 0.5em; color: var(--accent-dark); }
    .md-body h1 { font-size: 1.5rem; } .md-body h2 { font-size: 1.28rem; } .md-body h3 { font-size: 1.1rem; }
    .md-body p { margin: 0 0 0.9em; }
    .md-body ul, .md-body ol { margin: 0 0 0.9em; padding-left: 1.4em; }
    .md-body blockquote { margin: 0 0 0.9em; padding: 6px 14px; border-left: 3px solid var(--accent); background: rgba(204,106,45,0.07); color: var(--muted); border-radius: 0 8px 8px 0; }
    .md-body code { background: rgba(107,98,91,0.12); padding: 2px 6px; border-radius: 6px; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 0.92em; }
    .md-body pre { background: #2b241d; color: #f4efe7; padding: 14px 16px; border-radius: 12px; overflow: auto; }
    .md-body pre code { background: none; padding: 0; color: inherit; }
    .md-body a { color: var(--accent-dark); font-weight: 700; }
    .md-body hr { border: none; border-top: 1px solid var(--line); margin: 1.2em 0; }
    .avatar { width: 30px; height: 30px; border-radius: 50%; object-fit: cover; border: 1px solid var(--line); background: #f0ddc8; flex: none; vertical-align: middle; }
    .avatar-fallback { display: inline-flex; align-items: center; justify-content: center; color: #fff; background: linear-gradient(135deg,#cc6a2d,#8e4317); font-weight: 800; font-size: 0.85rem; }
    .author-chip { display: inline-flex; align-items: center; gap: 7px; }
    .detail-head .avatar, .author-lg .avatar { width: 44px; height: 44px; font-size: 1.1rem; }
    .author-bio { margin: 6px 0 0; color: var(--muted); font-size: 0.9rem; line-height: 1.6; white-space: pre-wrap; word-break: break-word; }
    .pet-badge { display: inline-flex; align-items: center; gap: 3px; padding: 2px 8px; border-radius: 999px; background: rgba(204,106,45,0.12); color: var(--accent-dark); font-size: 0.72rem; font-weight: 700; }
    a.author-link { text-decoration: none; color: inherit; cursor: pointer; }
    a.author-link:hover .author { color: var(--accent-dark); text-decoration: underline; }
    a.author-link:hover .avatar { filter: brightness(0.96); }
    .detail-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap; }
    .detail-head h2 { font-size: clamp(1.5rem, 3vw, 2.1rem); margin: 0 0 8px; }
    .replies-title { margin: 8px 0 16px; font-size: 1.1rem; color: var(--accent-dark); }
    .reply {
      border-top: 1px solid var(--line); padding: 16px 0;
    }
    .reply:first-of-type { border-top: none; }
    .reply-meta { font-size: 0.84rem; color: var(--muted); margin-bottom: 8px; display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
    .reply-meta .author { color: var(--accent-dark); font-weight: 700; }
    .reply-body { white-space: pre-wrap; word-break: break-word; line-height: 1.8; margin: 0; color: var(--ink); }

    .empty, .error, .loading {
      background: var(--paper); border: 1px dashed var(--line); border-radius: 18px;
      padding: 30px; color: var(--muted); line-height: 1.8; text-align: center;
    }
    .error { color: var(--danger); border-color: rgba(185,28,28,0.4); }
    [hidden] { display: none !important; }
    @media (prefers-reduced-motion: reduce) {
      .button, .post-card { transition: none; animation: none; }
      .button-primary { animation: none; }
      .post-card:hover { transform: none; }
    }
</style>
