<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import { startPage } from "./space.js";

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
        <div class="eyebrow">My Space</div>
        <h1>我的空间</h1>
        <p>这是你自己的写作空间。用下方写作器撰写文章，可保存为「草稿」（仅自己可见），也可一键「发布到论坛」与大家分享。</p>
      </div>
      <div class="me" id="me"></div>
    </section>

    <!-- 需要先设置用户名 -->
    <section class="panel" id="username-gate" hidden>
      <h2>先给自己起个用户名</h2>
      <p class="msg">用户名是你在论坛里的公开身份，全站唯一，设置后即可写作与发布。</p>
      <div class="field">
        <label for="set-username">用户名</label>
        <input type="text" id="set-username" maxlength="20" placeholder="2~20 位中文 / 字母 / 数字 / 下划线" autocomplete="username">
      </div>
      <div class="form-actions">
        <button type="button" class="button button-primary" id="set-username-btn">保存用户名</button>
        <span class="msg" id="set-username-msg"></span>
      </div>
    </section>

    <!-- 未登录：登录门禁（进入个人空间需先登录） -->
    <section class="panel" id="auth-gate" hidden>
      <h2>请先登录账号</h2>
      <p class="msg">进入「我的空间」需要先登录。登录后即可写作、保存草稿或发布到论坛。</p>
      <div class="form-actions">
        <a class="button button-primary" href="/welcome">去登录 / 注册 →</a>
        <a class="button button-secondary" href="/">返回首页</a>
      </div>
    </section>

    <!-- 确认登录状态前的占位 -->
    <div class="loading" id="checking">正在确认登录状态…</div>

    <div id="space-main" hidden>

    <!-- 个人资料：头像 + 自我介绍 -->
    <section class="panel" id="profile-panel">
      <div class="profile-head">
        <span id="profile-avatar"></span>
        <div class="pinfo">
          <div class="pname" id="profile-name"></div>
          <p class="pbio" id="profile-bio"></p>
        </div>
        <button type="button" class="button button-secondary" id="edit-profile-btn">编辑资料</button>
      </div>

      <div class="profile-edit" id="profile-edit" hidden>
        <div class="avatar-row">
          <span id="avatar-preview"></span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <label class="button button-secondary" style="cursor:pointer;">上传头像
              <input type="file" id="avatar-file" accept="image/*" hidden>
            </label>
            <button type="button" class="button button-ghost" id="avatar-remove">移除头像</button>
          </div>
        </div>
        <div class="field">
          <label for="bio-input">自我介绍（≤ 500 字）</label>
          <textarea id="bio-input" maxlength="500" placeholder="介绍一下你自己、你的方向或兴趣…" style="min-height:90px;font-family:inherit;"></textarea>
        </div>
        <div class="form-actions">
          <button type="button" class="button button-primary" id="save-profile">保存资料</button>
          <button type="button" class="button button-ghost" id="cancel-profile">取消</button>
          <span class="msg" id="profile-msg"></span>
        </div>
      </div>
    </section>

    <div class="toolbar-top">
      <button type="button" class="button button-primary" id="new-btn" hidden>✍ 写新文章</button>
    </div>

    <!-- 写作器 -->
    <section class="panel" id="editor-panel" hidden>
      <h2 id="editor-title">写新文章</h2>
      <div class="field">
        <label for="post-title">标题</label>
        <input type="text" id="post-title" maxlength="120" placeholder="给文章起个标题">
      </div>
      <div class="md-toolbar" id="md-toolbar">
        <button type="button" data-md="h2">H2 标题</button>
        <button type="button" data-md="bold">B 加粗</button>
        <button type="button" data-md="italic">I 斜体</button>
        <button type="button" data-md="ul">• 列表</button>
        <button type="button" data-md="ol">1. 有序</button>
        <button type="button" data-md="quote">❝ 引用</button>
        <button type="button" data-md="code">‹/› 代码</button>
        <button type="button" data-md="link">🔗 链接</button>
      </div>
      <div class="editor-grid">
        <div>
          <p class="pane-label">正文（支持 Markdown）</p>
          <textarea id="post-content" maxlength="20000" placeholder="在这里写作…&#10;&#10;## 小标题&#10;**加粗**、*斜体*、`代码`&#10;- 列表项&#10;> 引用"></textarea>
        </div>
        <div>
          <p class="pane-label">实时预览</p>
          <div class="preview md-body" id="preview"></div>
        </div>
      </div>
      <div class="form-actions">
        <button type="button" class="button button-secondary" id="save-draft">💾 保存到我的空间（草稿）</button>
        <button type="button" class="button button-primary" id="publish">🚀 发布到论坛</button>
        <button type="button" class="button button-ghost" id="cancel-edit">取消</button>
        <span class="msg" id="editor-msg"></span>
      </div>
    </section>

    <h2 style="font-size:1.2rem;margin:6px 2px 14px;color:var(--accent-dark);">我的文章</h2>
    <div id="posts"></div>

    <h2 style="font-size:1.2rem;margin:26px 2px 14px;color:var(--accent-dark);">关注动态</h2>
    <div id="feed"></div>
    </div><!-- /#space-main -->
  </main>
</template>

<style>
:root {
      --bg: #f4efe7; --paper: rgba(255,253,247,0.92); --card: #fffdf8; --ink: #1f1f1f;
      --muted: #6b625b; --accent: #cc6a2d; --accent-dark: #8e4317; --line: #e5dbcf;
      --danger: #b91c1c; --shadow: 0 22px 50px rgba(68,48,30,0.08);
    }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: Georgia, "Times New Roman", serif; color: var(--ink); min-height: 100vh;
      background: radial-gradient(circle at top left, rgba(204,106,45,0.14), transparent 22%),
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
    .hero { background: var(--paper); border: 1px solid rgba(229,219,207,0.96); border-radius: 26px;
      padding: 32px 36px; margin-bottom: 22px; box-shadow: var(--shadow);
      display: flex; align-items: flex-end; justify-content: space-between; gap: 18px; flex-wrap: wrap; }
    .eyebrow { letter-spacing: 0.22em; text-transform: uppercase; color: var(--accent-dark); font-size: 12px; font-weight: 700; margin-bottom: 12px; }
    .hero h1 { margin: 0 0 8px; font-size: clamp(2rem,4vw,2.8rem); line-height: 1.05; }
    .hero p { margin: 0; max-width: 56ch; color: var(--muted); line-height: 1.8; }
    .me { color: var(--muted); font-size: 0.9rem; white-space: nowrap; }
    .me b { color: var(--accent-dark); }

    .button { display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      padding: 12px 20px; border-radius: 999px; border: none; cursor: pointer; font: inherit; font-weight: 700;
      text-decoration: none; color: var(--ink); transition: transform 180ms ease, box-shadow 180ms ease, filter 180ms ease; }
    .button:disabled { opacity: 0.55; cursor: not-allowed; }
    .button-primary { background: linear-gradient(120deg,#cc6a2d,#e0883f,#8e4317,#cc6a2d); background-size: 300% 100%; color: #fff; animation: btn-flow 6s ease infinite; }
    .button-primary:not(:disabled):hover { transform: translateY(-2px); box-shadow: 0 14px 30px rgba(204,106,45,0.4); }
    .button-secondary { background: rgba(255,255,255,0.85); border: 1px solid var(--line); }
    .button-secondary:not(:disabled):hover { transform: translateY(-1px); }
    .button-ghost { background: none; padding: 8px 12px; color: var(--muted); font-size: 0.86rem; }
    .button-ghost:hover { color: var(--accent-dark); }
    .button-danger { color: var(--danger); }
    @keyframes btn-flow { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }

    .toolbar-top { display: flex; justify-content: flex-end; margin-bottom: 18px; }
    .panel { background: var(--card); border: 1px solid rgba(229,219,207,0.96); border-radius: 20px;
      box-shadow: var(--shadow); padding: 22px 24px; margin-bottom: 20px; }
    .panel h2 { margin: 0 0 14px; font-size: 1.25rem; }
    .field { display: grid; gap: 6px; margin-bottom: 14px; }
    .field label { font-weight: 700; font-size: 0.92rem; }
    .field input, .field textarea { width: 100%; padding: 12px 14px; border: 1px solid var(--line);
      border-radius: 12px; background: #fffefb; color: var(--ink); font: inherit; font-size: 1rem; resize: vertical;
      transition: border-color 150ms ease, box-shadow 150ms ease; }
    .field textarea { min-height: 230px; line-height: 1.7; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.95rem; }
    .field input:focus, .field textarea:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px rgba(204,106,45,0.14); }

    /* 写作器工具栏 */
    .md-toolbar { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
    .md-toolbar button { border: 1px solid var(--line); background: #fffefb; color: var(--ink); border-radius: 9px;
      padding: 6px 11px; font: inherit; font-size: 0.85rem; font-weight: 700; cursor: pointer; transition: all 140ms ease; }
    .md-toolbar button:hover { border-color: var(--accent); color: var(--accent-dark); transform: translateY(-1px); }
    .editor-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .editor-grid .pane-label { font-size: 0.82rem; color: var(--muted); font-weight: 700; margin: 0 0 6px; }
    .preview { border: 1px dashed var(--line); border-radius: 12px; padding: 14px 16px; background: #fffefb;
      min-height: 230px; overflow: auto; }
    @media (max-width: 760px) { .editor-grid { grid-template-columns: 1fr; } }

    .form-actions { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-top: 16px; }
    .msg { min-height: 18px; font-size: 0.9rem; line-height: 1.6; color: var(--muted); }
    .msg.error { color: var(--danger); } .msg.success { color: #2f6b30; }

    /* 渲染后的正文样式（预览 + 公开展示一致） */
    .md-body { line-height: 1.85; color: var(--ink); word-break: break-word; }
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
    .md-empty { color: var(--muted); }

    /* 头像 + 个人资料 */
    .avatar { width: 44px; height: 44px; border-radius: 50%; object-fit: cover; border: 1px solid var(--line); background: #f0ddc8; flex: none; }
    .avatar-fallback { display: inline-flex; align-items: center; justify-content: center; color: #fff;
      background: linear-gradient(135deg, #cc6a2d, #8e4317); font-weight: 800; }
    .profile-head { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
    .profile-head .avatar { width: 64px; height: 64px; font-size: 1.5rem; }
    .profile-head .pinfo { flex: 1 1 220px; }
    .profile-head .pname { font-size: 1.15rem; font-weight: 800; color: var(--accent-dark); }
    .profile-head .pbio { margin: 4px 0 0; color: var(--muted); line-height: 1.7; white-space: pre-wrap; word-break: break-word; }
    .profile-edit { margin-top: 16px; border-top: 1px dashed var(--line); padding-top: 16px; }
    .avatar-row { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; margin-bottom: 12px; }
    .avatar-row .avatar { width: 72px; height: 72px; font-size: 1.7rem; }
    #feed .post-card { cursor: pointer; transition: transform 180ms ease, box-shadow 180ms ease; }
    #feed .post-card:hover { transform: translateY(-3px); box-shadow: 0 24px 48px rgba(68,48,30,0.14); }
    a.author-link { text-decoration: none; color: inherit; display: inline-flex; align-items: center; gap: 7px; }
    a.author-link b { color: var(--accent-dark); font-weight: 700; }
    a.author-link:hover b { text-decoration: underline; }
    #feed .avatar { width: 26px; height: 26px; }

    /* 我的文章列表 */
    .post-card { background: var(--card); border: 1px solid rgba(229,219,207,0.96); border-radius: 18px;
      box-shadow: var(--shadow); padding: 18px 20px; margin-bottom: 14px; }
    .post-card h3 { margin: 0 0 8px; font-size: 1.2rem; line-height: 1.3; }
    .post-meta { font-size: 0.84rem; color: var(--muted); display: flex; gap: 12px; flex-wrap: wrap; align-items: center; margin-bottom: 10px; }
    .post-excerpt { margin: 0 0 14px; color: var(--muted); line-height: 1.7; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .badge { display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border-radius: 999px; font-size: 0.78rem; font-weight: 700; }
    .badge.pub { background: rgba(47,107,48,0.14); color: #2f6b30; }
    .badge.draft { background: rgba(107,98,91,0.15); color: var(--muted); }
    .card-actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .empty, .error, .loading { background: var(--paper); border: 1px dashed var(--line); border-radius: 18px;
      padding: 30px; color: var(--muted); line-height: 1.8; text-align: center; }
    .error { color: var(--danger); border-color: rgba(185,28,28,0.4); }
    [hidden] { display: none !important; }
</style>
