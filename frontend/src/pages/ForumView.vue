<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import { startPage } from "./forum.js";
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

  <main class="wrap forum-page">
    <section class="forum-intro">
      <div>
        <div class="eyebrow">Community forum</div>
        <h1>论坛</h1>
        <p><span class="phrase">分享项目进展，</span><span class="phrase">交流技术问题，</span><span class="phrase">记录学习心得。</span></p>
      </div>
      <button type="button" class="button button-primary" id="compose-toggle" hidden aria-controls="compose-panel">
        <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true"><path d="M4 16 17 3l4 4-13 13-5 1zM14 6l4 4"/></svg>
        <span id="compose-label">发表新帖</span>
      </button>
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
      <section class="panel" id="compose-panel" hidden>
        <h2>发表新帖</h2>
        <div class="field">
          <label for="post-title">标题</label>
          <input type="text" id="post-title" maxlength="120" placeholder="给你的文章 / 话题起个标题">
        </div>
        <div class="field">
          <div class="writing-head">
            <label for="post-content">正文</label>
            <button type="button" class="forum-text" id="preview-toggle" aria-pressed="false">预览排版</button>
          </div>
          <div id="post-preview" class="md-body" hidden></div>
          <textarea id="post-content" maxlength="20000" placeholder="分享你的想法，支持 Markdown 排版…"></textarea>
        </div>
        <div class="writing-head writing-note"><span id="draft-state" role="status"></span><span id="write-count">0 / 20000</span></div>
        <div class="form-actions">
          <button type="button" class="button button-primary" id="post-submit">发布</button>
          <button type="button" class="button button-ghost" id="compose-cancel">收起</button>
          <button type="button" class="forum-text" id="draft-clear">清空草稿</button>
          <span class="msg" id="post-msg" role="status"></span>
        </div>
      </section>

      <div class="forum-tools" id="forum-tools" hidden>
        <h2>讨论区 <span id="post-total" aria-live="polite"></span></h2>
        <label class="forum-search">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
          <input type="search" id="post-search" aria-label="搜索标题、摘要或作者" placeholder="搜索标题、摘要或作者">
        </label>
        <select id="post-order" aria-label="帖子排序">
          <option value="recent">最新发布</option>
          <option value="replies">回复最多</option>
          <option value="likes">点赞最多</option>
        </select>
        <div id="forum-filters" role="group" aria-label="筛选讨论">
          <button type="button" data-scope="all" aria-pressed="true">全部讨论</button>
          <button type="button" data-scope="mine" aria-pressed="false">我发布的</button>
          <button type="button" data-scope="liked" aria-pressed="false">我赞过的</button>
          <button type="button" data-scope="unanswered" aria-pressed="false">待回复</button>
        </div>
      </div>
      <div id="posts"></div>
      <p id="forum-limit" class="msg" hidden>搜索和筛选范围为当前列表的 200 篇帖子，置顶优先。</p>
    </section>

    <!-- 详情视图 -->
    <section id="detail-view" hidden>
      <div class="toolbar discussion-nav">
        <button type="button" class="button button-secondary" id="back-btn">← 返回列表</button>
        <button type="button" class="forum-text" id="copy-post" aria-live="polite">复制帖子链接</button>
      </div>
      <article class="panel" id="detail-post"></article>

      <section class="panel" id="discussion" hidden>
        <div class="writing-head">
        <h3 class="replies-title" id="replies-title">讨论</h3>
        <button type="button" class="forum-text" id="reply-order" aria-pressed="false">最新在前</button>
        </div>
        <div id="replies"></div>

        <div class="field" style="margin-top:18px;">
          <div class="writing-head"><label for="reply-content">写下你的回复</label><small id="reply-draft"></small></div>
          <textarea id="reply-content" maxlength="5000" placeholder="参与讨论…" style="min-height:110px;"></textarea>
        </div>
        <div class="form-actions">
          <button type="button" class="button button-primary" id="reply-submit">回复</button>
          <span class="msg" id="reply-msg" role="status"></span>
        </div>
      </section>
    </section>
    </div><!-- /#forum-main -->
  </main>
  <SiteFooter />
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
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      font-family: var(--font-body);
      color: var(--ink);
      background:
        radial-gradient(circle at top left, color-mix(in srgb, var(--accent) 14%, transparent), transparent 22%),
        radial-gradient(circle at bottom right, rgba(142,67,23,0.08), transparent 24%),
        linear-gradient(180deg, #f8f4ed 0%, var(--bg) 100%);
      min-height: 100dvh;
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
    .forum-page { width: 100%; max-width: 1000px; margin: 0 auto; padding: 38px 24px 72px; flex: 1; }
    .forum-intro {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 18px;
      flex-wrap: wrap;
      margin-bottom: 28px;
    }
    .forum-intro .eyebrow { letter-spacing: .2em; text-transform: uppercase; color: var(--accent-dark); font-size: .75rem; font-weight: 700; }
    .forum-intro h1 { margin: 6px 0; font-size: clamp(2rem,4vw,2.6rem); }
    .forum-intro p { margin: 0; color: var(--muted); line-height: 1.75; text-wrap: balance; }
    .forum-page:has(#detail-view:not([hidden])) .forum-intro { display: none; }
    .forum-tools { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 16px; }
    .forum-tools h2 { margin: 0 auto 0 0; font-size: 1.16rem; }
    #post-total { display: inline-block; padding: 2px 10px; background: var(--card); font-size: .85rem; border-radius: 1em; color: var(--accent-dark); }
    .forum-search { display: flex; align-items: center; gap: 8px; padding: 0 14px; color: var(--muted); min-width: 0; }
    .forum-search, #post-order { border: 1px solid var(--line); border-radius: 14px; background: var(--card); min-height: 44px; }
    #post-search, #post-order { font: inherit; color: var(--ink); font-size: .92rem; }
    #post-order { padding: 0 10px; cursor: pointer; }
    #post-search { width: 15em; min-width: 0; flex: 1; border: 0; background: transparent; outline: none; }
    .forum-search:focus-within { outline: 2px solid var(--accent); }
    .forum-page .post-card { border-color: var(--line); padding: 24px 28px; overflow-wrap: anywhere; }
    .forum-page .post-card .post-meta { margin-bottom: 14px; gap: 8px; }
    .post-meta time { margin-left: auto; font-size: .82rem; }
    .post-title { color: inherit; text-decoration: none; }
    .post-title:hover { color: var(--accent-dark); }
    .post-actions { margin-top: 18px; padding-top: 12px; display: flex; gap: 14px; flex-wrap: wrap; align-items: center; border-top: 1px solid var(--line); }
    .post-actions .reply-link { margin-right: auto; display: inline-flex; align-items: center; gap: 6px; color: var(--muted); font-size: .9rem; text-decoration: none; }
    .reply-link:hover { color: var(--accent-dark); }
    .forum-page .like-btn { min-height: 40px; }
    .forum-page .like-btn.liked { color: white; background: var(--accent-btn); border-color: var(--accent-btn); }
    .like-message { font-size: .86rem; color: var(--danger); }
    .like-message:empty { display: none; }
    .forum-page .author-chip, .forum-page .author-chip > div { min-width: 0; max-width: 100%; overflow-wrap: anywhere; }
    @media (max-width: 650px) {
      .forum-page { padding: 24px 16px 56px; }
      .forum-intro { display: grid; grid-template-columns: 1fr auto; gap: 10px; }
      .forum-intro > div { display: contents; }
      .forum-intro .eyebrow, .forum-intro p { grid-column: 1 / -1; }
      #compose-toggle { grid-area: 2 / 2; }
      .forum-tools h2 { width: 100%; }
      .forum-search { flex: 1; padding: 0 10px; gap: 5px; }
      #post-search { font-size: 1rem; }
      .forum-page .post-card, .forum-page .panel { padding: 18px; }
      .post-meta time { width: 100%; }
    }

    .button {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      padding: 12px 20px; border-radius: 999px; border: none; cursor: pointer;
      font: inherit; font-weight: 700; text-decoration: none; color: var(--ink);
      transition: transform 180ms ease, box-shadow 180ms ease, filter 180ms ease;
    }
    .button:disabled { opacity: 0.55; cursor: not-allowed; }
    .button-primary { background: linear-gradient(120deg, #cc6a2d, #e0883f, #8e4317, #cc6a2d); background-size: 300% 100%; color: #fff; animation: btn-flow 6s ease infinite; }
    .button-primary:not(:disabled):hover { transform: translateY(-2px); box-shadow: 0 14px 30px color-mix(in srgb, var(--accent) 40%, transparent); }
    .button-secondary { background: rgba(255,255,255,0.85); border: 1px solid var(--line); }
    .button-secondary:not(:disabled):hover { transform: translateY(-1px); }
    .button-ghost { background: none; padding: 8px 12px; color: var(--muted); font-size: 0.86rem; }
    .button-ghost:hover { color: var(--accent-dark); }
    .button-danger { color: var(--danger); }
    @keyframes btn-flow { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }

    .toolbar { display: flex; justify-content: flex-end; margin-bottom: 18px; }

    .panel {
      background: var(--card); border: 1px solid var(--line);
      border-radius: 20px; box-shadow: var(--shadow); padding: 22px 24px; margin-bottom: 20px;
    }
    .panel h2 { margin: 0 0 14px; font-size: 1.25rem; }
    .field { display: grid; gap: 6px; margin-bottom: 14px; }
    .field label { font-weight: 700; font-size: 0.92rem; }
    .field input, .field textarea {
      width: 100%; padding: 12px 14px; border: 1px solid var(--line); border-radius: 12px;
      background: var(--card); color: var(--ink); font: inherit; font-size: 1rem; resize: vertical;
      transition: border-color 150ms ease, box-shadow 150ms ease;
    }
    .field textarea { min-height: 160px; line-height: 1.7; }
    .field input:focus, .field textarea:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent); }
    .form-actions { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
    .msg { min-height: 18px; font-size: 0.9rem; line-height: 1.6; color: var(--muted); }
    .msg.error { color: var(--danger); }
    .msg.success { color: #2f6b30; }

    .post-card {
      background: var(--card); border: 1px solid var(--line);
      border-radius: 18px; box-shadow: var(--shadow); padding: 20px 22px; margin-bottom: 16px;
      cursor: pointer; transition: transform 180ms ease, box-shadow 180ms ease;
      animation: card-in 500ms ease backwards; animation-delay: calc(min(var(--i,0), 4) * 40ms);
    }
    .post-card:hover { transform: translateY(-3px); box-shadow: 0 24px 48px rgba(68,48,30,0.14); }
    @keyframes card-in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
    .post-card h3 { margin: 0 0 8px; font-size: 1.3rem; line-height: 1.3; }
    .post-meta { font-size: 0.85rem; color: var(--muted); margin-bottom: 10px; display: flex; gap: 12px; flex-wrap: wrap; align-items: center; }
    .post-meta .author { color: var(--accent-dark); font-weight: 700; }
    .post-excerpt { margin: 0; text-wrap: balance; color: var(--muted); line-height: 1.8; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
    .like-btn {
      display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--line);
      background: var(--card); color: var(--muted); border-radius: 999px; padding: 4px 12px;
      font: inherit; font-size: 0.82rem; font-weight: 700; cursor: pointer;
      transition: color 150ms ease, border-color 150ms ease, transform 150ms ease, background-color 150ms ease;
    }
    .like-btn:hover { border-color: var(--accent); color: var(--accent-dark); transform: translateY(-1px); }
    .like-btn.liked { background: color-mix(in srgb, var(--accent) 12%, transparent); border-color: var(--accent); color: var(--accent-dark); }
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
    .md-body blockquote { margin: 0 0 0.9em; padding: 6px 14px; border-left: 3px solid var(--accent); background: color-mix(in srgb, var(--accent) 7%, transparent); color: var(--muted); border-radius: 0 8px 8px 0; }
    .md-body code { background: rgba(107,98,91,0.12); padding: 2px 6px; border-radius: 6px; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 0.92em; }
    .md-body pre { background: #2b241d; color: #f4efe7; padding: 14px 16px; border-radius: 12px; overflow: auto; }
    .md-body pre code { background: none; padding: 0; color: inherit; }
    .md-body a { color: var(--accent-dark); font-weight: 700; }
    .md-body hr { border: none; border-top: 1px solid var(--line); margin: 1.2em 0; }
    .avatar { width: 30px; height: 30px; border-radius: 50%; object-fit: cover; border: 1px solid var(--line); background: var(--bg); flex: none; vertical-align: middle; }
    .avatar-fallback { display: inline-flex; align-items: center; justify-content: center; position: relative; overflow: hidden; color: var(--accent-dark); font-weight: 800; font-size: 0.85rem; }
    .avatar-fallback img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .author-chip { display: inline-flex; align-items: center; gap: 7px; }
    .detail-head .avatar, .author-lg .avatar { width: 44px; height: 44px; font-size: 1.1rem; }
    .author-bio { margin: 6px 0 0; color: var(--muted); font-size: 0.9rem; line-height: 1.6; white-space: pre-wrap; word-break: break-word; }
    .pet-badge { display: inline-flex; align-items: center; gap: 3px; padding: 2px 8px; border-radius: 999px; background: color-mix(in srgb, var(--accent) 12%, transparent); color: var(--accent-dark); font-size: 0.72rem; font-weight: 700; }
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
      .button, .post-card, .like-btn, .like-btn.liked .like-ic { transition: none; animation: none; }
      .button-primary { animation: none; }
      .post-card:hover { transform: none; }
    }

    #forum-filters { display: flex; gap: clamp(12px, 3vw, 32px); width: 100%; border-bottom: 1px solid var(--line); }
    #forum-filters button, .forum-text { background: transparent; border: none; color: var(--muted); cursor: pointer; font: 600 .92rem/1.5 var(--font-body); padding: 10px 0; }
    #forum-filters button { border-bottom: 3px solid transparent; margin-bottom: -1px; }
    #forum-filters button[aria-pressed=true] { border-color: var(--accent-btn); color: var(--accent-dark); }
    .forum-text, #forum-filters button:hover { color: var(--accent-dark); }
    .forum-text:hover { text-decoration: underline; }
    .forum-page .discussion-nav, .writing-head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
    .writing-note, #reply-draft { color: var(--muted); font-size: .85rem; }
    #post-preview { background: var(--bg); min-height: 160px; padding: 16px; border-radius: 14px; overflow-wrap: anywhere; }
    #discussion .replies-title { margin: 0; }
    #discussion .reply-meta .forum-text { margin-left: auto; }
    #discussion .reply-body, #detail-post, .forum-page .md-body { overflow-wrap: anywhere; }
    .forum-page .md-body pre { max-width: 100%; overflow-x: auto; }
    .forum-page .like-btn.liked .like-ic { color: inherit; }
    #reply-content, #discussion { scroll-margin-top: 100px; }
    @media (max-width: 480px) {
      #forum-filters { gap: 4px; justify-content: space-between; }
      #forum-filters button { font-size: clamp(.8rem, 3.8vw, .94rem); }
      .forum-page .detail-head { flex-wrap: wrap; }
      .forum-page #compose-panel .button { padding-inline: 14px; }
    }
</style>
