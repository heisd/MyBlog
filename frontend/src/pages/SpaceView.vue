<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import { startPage } from "./space.js";
import SiteHeader from "../components/SiteHeader.vue";
import SiteFooter from "../components/SiteFooter.vue";

import FollowPanel from "../components/FollowPanel.vue";

const follows = ref(null);
let stop = () => {};
onMounted(() => {
  stop = startPage((request, refresh) => follows.value?.init(request, refresh)) || (() => {});
});
onBeforeUnmount(() => stop());
</script>

<template>
  <SiteHeader />

  <main class="wrap space-page">
    <section class="space-intro">
      <div>
        <div class="eyebrow">My Space</div>
        <h1>我的空间</h1>
        <p><span class="phrase">草稿仅自己可见，</span><span class="phrase">发布后可在论坛分享。</span></p>
      </div>
      <button type="button" class="button button-primary" id="new-btn" hidden>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 16 17 3l4 4-13 13-5 1zM14 6l4 4"/></svg>
        写新文章
      </button>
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

      <FollowPanel ref="follows" />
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

    <section class="like-history" aria-labelledby="history-heading">
      <div class="history-head">
        <h2 id="history-heading">我赞过的</h2>
        <div class="history-switch" role="group" aria-label="点赞分类">
          <button type="button" aria-controls="liked-projects" aria-pressed="true">项目点赞 <b>—</b></button>
          <button type="button" aria-controls="liked-forum" aria-pressed="false">论坛点赞 <b>—</b></button>
        </div>
      </div>
      <div id="liked-projects" class="history-list" aria-live="polite">加载中…</div>
      <div id="liked-forum" class="history-list" aria-live="polite" hidden>加载中…</div>
    </section>

    <div class="space-columns">
      <section>
        <h2>我的文章 <span id="post-count"></span></h2>
        <div id="posts"></div>
      </section>
      <section>
        <h2>关注动态 <a href="/forum">逛逛论坛 ↗</a></h2>
        <div id="feed"></div>
      </section>
    </div>
    </div><!-- /#space-main -->
  </main>
  <SiteFooter />
</template>

<style>
    .like-history { margin-bottom: 30px; }
    .history-head, .history-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
    .history-head { flex-wrap: wrap; margin-bottom: 14px; }
    .history-head h2 { margin: 0; font-size: 1.18rem; }
    .history-switch { display: flex; padding: 3px; border-radius: 24px; background: color-mix(in srgb, var(--accent) 10%, var(--card)); }
    .history-switch button { padding: 8px 15px; border: none; color: var(--accent-dark); background: transparent; border-radius: inherit; font: 600 .88rem var(--font-body); cursor: pointer; }
    .history-switch button[aria-pressed=true] { background: var(--accent-btn); color: white; }
    .history-switch b { margin-left: 4px; font-variant-numeric: tabular-nums; }
    .history-list { overflow: auto; max-height: 20rem; padding: 0 20px; background: var(--card); color: var(--muted); border: 1px solid var(--line); border-radius: 18px; }
    .history-list p { text-align: center; font-size: .94rem; padding: 6px 0; }
    .history-list p a, .history-list button[data-retry] { color: var(--accent-dark); font: inherit; background: none; border: 0; cursor: pointer; text-decoration: underline; }
    .history-row { padding: 15px 0; }
    .history-row + .history-row { border-top: 1px solid var(--line); }
    .history-row a { color: var(--ink); text-decoration: none; overflow-wrap: anywhere; line-height: 1.6; }
    .history-row a:hover strong { color: var(--accent-dark); text-decoration: underline; }
    .history-row small { color: var(--muted); display: block; margin-top: 3px; }
    .history-row .like-control { flex: none; max-width: 8rem; }
    .history-row .like-action[aria-pressed=true] { background: transparent; border-color: var(--line); color: var(--accent-dark); }
    @media (max-width: 480px) {
      .history-switch { width: 100%; }
      .history-switch button { flex: 1; padding-inline: 6px; }
      .history-list { padding-inline: 12px; }
      .history-row .like-control { max-width: 6.8rem; }
      .history-row .like-action { padding-inline: 8px; }
    }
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
    body:has(.space-page) { display: flex; flex-direction: column; min-height: 100dvh; }
    .wrap.space-page { flex: 1 0 auto; width: 100%; }
    .wrap { max-width: 1000px; margin: 0 auto; padding: 40px 24px 80px; }
    .space-intro {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 18px;
      margin-bottom: 26px;
    }
    .space-intro .eyebrow { font: bold 12px var(--font-heading); letter-spacing: .22em; text-transform: uppercase; color: var(--accent-dark); }
    .space-intro h1 { margin: 6px 0; font-size: clamp(2rem,4vw,2.6rem); }
    .space-intro p { margin: 0; line-height: 1.75; font-size: .94rem; color: var(--muted); }
    .space-page #profile-panel {
      background:
        repeating-radial-gradient(ellipse 180px 130px at 88% 160%, transparent 0 14px, color-mix(in srgb, var(--accent) 12%, transparent) 15px 16px, transparent 17px 23px) right top / 44% 108px no-repeat,
        linear-gradient(110deg, var(--card) 38%, color-mix(in srgb, var(--accent) 12%, var(--card)));
      border-color: var(--line);
      padding: 28px;
      margin-bottom: 32px;
    }
    #profile-avatar { display: flex; border-radius: 50%; box-shadow: 0 0 0 4px var(--card), 0 0 0 5px var(--line); }
    .space-page .profile-head .pinfo { min-width: 0; overflow-wrap: anywhere; }
    .space-page .profile-head .pname { color: var(--ink); font-size: 1.35rem; }
    .space-page .profile-head .pbio { font-size: .92rem; }
    .space-columns { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); gap: 24px; overflow-wrap: anywhere; }
    .space-columns h2 { display: flex; align-items: center; gap: 10px; margin: 0 0 14px; font-size: 1.18rem; }
    #post-count:not(:empty) { font: 600 13px var(--font-body); padding: 2px 9px; background: var(--card); border-radius: 12px; color: var(--accent-dark); }
    .space-columns h2 a { margin-left: auto; color: var(--accent-dark); font-size: .88rem; text-decoration: none; }
    .space-columns h2 a:hover { text-decoration: underline; }
    .space-columns .empty {
      display: grid;
      justify-items: center;
      align-content: center;
      gap: 8px;
      min-height: 224px;
      padding: 22px;
      border-style: solid;
      font-size: .92rem;
      line-height: 1.6;
    }
    .space-columns .empty span { text-wrap: balance; }
    .space-columns .empty strong { font-size: 1.05rem; color: var(--ink); }
    .space-columns .empty svg { width: 72px; height: 64px; color: var(--accent-dark); margin-bottom: 4px; }
    @media (max-width: 760px) {
      .wrap.space-page { padding: 24px 16px 60px; }
      .space-columns { grid-template-columns: minmax(0,1fr); }
      .space-page #profile-panel { padding: 20px; }
      .space-page .profile-head { gap: 12px; }
      .space-page .profile-head .pinfo { flex: 1 1 100px; }
      .space-page .profile-head .avatar { width: 48px; height: 48px; }
      .space-page #edit-profile-btn { padding: 9px 14px; }
      .space-columns .empty { min-height: 178px; }
    }
    .button { display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      padding: 12px 20px; border-radius: 999px; border: none; cursor: pointer; font: inherit; font-weight: 700;
      text-decoration: none; color: var(--ink); transition: transform 180ms ease, box-shadow 180ms ease, filter 180ms ease; }
    .button:disabled { opacity: 0.55; cursor: not-allowed; }
    .button-primary { background: linear-gradient(120deg,#cc6a2d,#e0883f,#8e4317,#cc6a2d); background-size: 300% 100%; color: #fff; animation: btn-flow 6s ease infinite; }
    .button-primary:not(:disabled):hover { transform: translateY(-2px); box-shadow: 0 14px 30px color-mix(in srgb, var(--accent) 40%, transparent); }
    .button-secondary { background: rgba(255,255,255,0.85); border: 1px solid var(--line); }
    .button-secondary:not(:disabled):hover { transform: translateY(-1px); }
    .button-ghost { background: none; padding: 8px 12px; color: var(--muted); font-size: 0.86rem; }
    .button-ghost:hover { color: var(--accent-dark); }
    .button-danger { color: var(--danger); }
    @keyframes btn-flow { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }

    .panel { background: var(--card); border: 1px solid var(--line); border-radius: 20px;
      box-shadow: var(--shadow); padding: 22px 24px; margin-bottom: 20px; }
    .panel h2 { margin: 0 0 14px; font-size: 1.25rem; }
    .field { display: grid; gap: 6px; margin-bottom: 14px; }
    .field label { font-weight: 700; font-size: 0.92rem; }
    .field input, .field textarea { width: 100%; padding: 12px 14px; border: 1px solid var(--line);
      border-radius: 12px; background: var(--card); color: var(--ink); font: inherit; font-size: 1rem; resize: vertical;
      transition: border-color 150ms ease, box-shadow 150ms ease; }
    .field textarea { min-height: 230px; line-height: 1.7; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 0.95rem; }
    .field input:focus, .field textarea:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent); }

    /* 写作器工具栏 */
    .md-toolbar { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
    .md-toolbar button { border: 1px solid var(--line); background: var(--card); color: var(--ink); border-radius: 9px;
      padding: 6px 11px; font: inherit; font-size: 0.85rem; font-weight: 700; cursor: pointer; transition: all 140ms ease; }
    .md-toolbar button:hover { border-color: var(--accent); color: var(--accent-dark); transform: translateY(-1px); }
    .editor-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .editor-grid .pane-label { font-size: 0.82rem; color: var(--muted); font-weight: 700; margin: 0 0 6px; }
    .preview { border: 1px dashed var(--line); border-radius: 12px; padding: 14px 16px; background: var(--card);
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
    .md-body blockquote { margin: 0 0 0.9em; padding: 6px 14px; border-left: 3px solid var(--accent); background: color-mix(in srgb, var(--accent) 7%, transparent); color: var(--muted); border-radius: 0 8px 8px 0; }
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
    .post-card { background: var(--card); border: 1px solid var(--line); border-radius: 18px;
      box-shadow: var(--shadow); padding: 18px 20px; margin-bottom: 14px; }
    .post-card h3 { margin: 0 0 8px; font-size: 1.2rem; line-height: 1.5; }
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
