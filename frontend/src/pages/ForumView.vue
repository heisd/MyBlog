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

  <main class="wrap interior-page forum-page">
    <section class="forum-intro">
      <div>
        <div class="eyebrow">Community forum</div>
        <h1>论坛</h1>
        <p><span class="phrase">分享项目进展，</span><span class="phrase">交流技术问题，</span><span class="phrase">记录学习心得。</span></p>
      </div>
      <button type="button" class="button button-primary" id="compose-toggle" hidden aria-controls="compose-panel">
        <svg width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true"><path d="M4 16 17 3l4 4-13 13-5 1zM14 6l4 4"/></svg>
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
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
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
.forum-page {
  width: 100%;
  max-width: var(--narrow-max, 980px);
  margin: 0 auto;
  padding-top: clamp(32px, 5vw, 50px);
  padding-bottom: clamp(56px, 7vw, 84px);
}

.forum-page .forum-intro {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  flex-wrap: wrap;
  margin-bottom: 26px;
}

.forum-page .forum-intro .eyebrow {
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--accent-dark);
  font-size: 0.76rem;
  font-weight: 700;
}

.forum-page .forum-intro h1 {
  margin: 8px 0;
  font-size: clamp(2rem, 4vw, 2.7rem);
  line-height: 1.12;
}

.forum-page .forum-intro p {
  margin: 0;
  color: var(--muted);
  line-height: 1.75;
}

.forum-page:has(#detail-view:not([hidden])) .forum-intro {
  display: none;
}

.forum-page .forum-tools {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 20px;
  padding: 14px 16px;
  background: var(--glass-bg);
  backdrop-filter: blur(18px) saturate(160%);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg, 20px);
  box-shadow: var(--glass-highlight), var(--shadow-sm);
}

.forum-page .forum-tools h2 {
  margin: 0 auto 0 0;
  font-size: 1.12rem;
}

.forum-page #post-total {
  display: inline-block;
  margin-left: 6px;
  padding: 2px 10px;
  background: var(--glass-tint);
  font-size: 0.82rem;
  font-variant-numeric: tabular-nums;
  border-radius: var(--radius-pill, 999px);
  color: var(--accent-dark);
}

.forum-page .forum-search {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 14px;
  color: var(--muted);
  min-width: 0;
}

.forum-page .forum-search,
.forum-page #post-order {
  border: 1px solid var(--line);
  border-radius: var(--radius-pill, 999px);
  background: var(--card);
  min-height: var(--touch-min, 44px);
}

.forum-page #post-search,
.forum-page #post-order {
  font: inherit;
  color: var(--ink);
  font-size: 0.92rem;
}

.forum-page #post-order {
  padding: 0 14px;
  cursor: pointer;
}

.forum-page #post-search {
  width: 15em;
  min-width: 0;
  flex: 1;
  border: 0;
  background: transparent;
  outline: none;
}

.forum-page .forum-search:focus-within,
.forum-page #post-order:focus-visible {
  border-color: var(--accent);
  box-shadow: var(--focus-ring);
  outline: none;
}

.forum-page .post-card {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg, 20px);
  box-shadow: var(--glass-highlight), var(--shadow);
  padding: 22px 26px;
  margin-bottom: 16px;
  overflow-wrap: anywhere;
  cursor: pointer;
  transition: transform 200ms var(--ease-apple), box-shadow 200ms var(--ease-apple), border-color 180ms var(--ease-apple);
  animation: card-in 420ms var(--ease-apple) backwards;
  animation-delay: calc(min(var(--i, 0), 4) * 35ms);
}

.forum-page .post-card:hover {
  transform: translateY(-2px);
  border-color: var(--line-strong);
  box-shadow: var(--glass-highlight), var(--shadow-lg);
}

@keyframes card-in {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: none; }
}

.forum-page .post-card .post-meta {
  margin-bottom: 12px;
  gap: 8px;
}

.forum-page .post-meta {
  font-size: 0.85rem;
  color: var(--muted);
  margin-bottom: 10px;
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;
}

.forum-page .post-meta .author { color: var(--accent-dark); font-weight: 700; }
.forum-page .post-meta time { margin-left: auto; font-size: 0.82rem; font-variant-numeric: tabular-nums; }
.forum-page .post-card h3 { margin: 0 0 8px; font-size: 1.26rem; line-height: 1.32; }
.forum-page .post-title { color: inherit; text-decoration: none; }
.forum-page .post-title:hover { color: var(--accent-dark); }
.forum-page .post-excerpt {
  margin: 0;
  color: var(--muted);
  line-height: 1.8;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.forum-page .post-actions {
  margin-top: 16px;
  padding-top: 12px;
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  align-items: center;
  border-top: 1px solid var(--line);
}

.forum-page .post-actions .reply-link {
  margin-right: auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--muted);
  font-size: 0.9rem;
  text-decoration: none;
}

.forum-page .reply-link:hover { color: var(--accent-dark); }

.forum-page .like-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--muted);
  border-radius: var(--radius-pill, 999px);
  padding: 5px 14px;
  font: inherit;
  font-size: 0.84rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  transition: color 150ms var(--ease-apple), border-color 150ms var(--ease-apple), transform 150ms var(--ease-apple), background-color 150ms var(--ease-apple);
}

.forum-page .like-btn:hover { border-color: var(--accent); color: var(--accent-dark); }
.forum-page .like-btn.liked { color: #fff; background: var(--accent-btn); border-color: var(--accent-btn); }
.forum-page .like-btn .like-ic { font-size: 0.95rem; line-height: 1; color: inherit; }
.forum-page .like-btn.liked .like-ic { animation: like-pop 320ms var(--ease-apple); }
.forum-page .like-btn:disabled { opacity: 0.6; cursor: default; transform: none; }
@keyframes like-pop { 0%{transform:scale(1)} 40%{transform:scale(1.32)} 100%{transform:scale(1)} }

.forum-page .like-message { font-size: 0.86rem; color: var(--danger); }
.forum-page .like-message:empty { display: none; }
.forum-page .author-chip,
.forum-page .author-chip > div { min-width: 0; max-width: 100%; overflow-wrap: anywhere; }

.forum-page .button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: var(--touch-min, 44px);
  padding: 10px 20px;
  border-radius: var(--radius-pill, 999px);
  border: 1px solid transparent;
  cursor: pointer;
  font: inherit;
  font-weight: 700;
  text-decoration: none;
  color: var(--ink);
  transition: transform 180ms var(--ease-apple), box-shadow 180ms var(--ease-apple), background-color 180ms var(--ease-apple);
}

.forum-page .button:disabled { opacity: 0.55; cursor: not-allowed; }
.forum-page .button-ghost { background: none; padding: 8px 12px; color: var(--muted); font-size: 0.88rem; }
.forum-page .button-ghost:hover { color: var(--accent-dark); background: var(--glass-tint); }
.forum-page .button-danger { color: var(--danger); }

.forum-page .toolbar { display: flex; justify-content: flex-end; margin-bottom: 18px; }

.forum-page .panel {
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: var(--radius-xl, 24px);
  box-shadow: var(--glass-highlight), var(--shadow);
  padding: clamp(20px, 3vw, 28px);
  margin-bottom: 20px;
}

.forum-page .panel h2 { margin: 0 0 14px; font-size: 1.25rem; }
.forum-page .field { display: grid; gap: 6px; margin-bottom: 14px; }
.forum-page .field label { font-weight: 650; font-size: 0.92rem; }
.forum-page .field input,
.forum-page .field textarea {
  width: 100%;
  min-height: var(--touch-min, 44px);
  padding: 11px 14px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--card);
  color: var(--ink);
  font: inherit;
  font-size: 1rem;
  resize: vertical;
  transition: border-color 150ms var(--ease-apple), box-shadow 150ms var(--ease-apple);
}
.forum-page .field textarea { min-height: 160px; line-height: 1.75; }
.forum-page .field input:focus,
.forum-page .field textarea:focus { outline: none; border-color: var(--accent); box-shadow: var(--focus-ring); }

.forum-page .form-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.forum-page .msg { min-height: 18px; font-size: 0.9rem; line-height: 1.6; color: var(--muted); }
.forum-page .msg.error { color: var(--danger); }
.forum-page .msg.success { color: var(--success); }

.forum-page .post-body { white-space: pre-wrap; word-break: break-word; line-height: 1.9; color: var(--ink); font-size: 1.04rem; margin: 0; }
.forum-page .md-body { line-height: 1.9; color: var(--ink); font-size: 1.04rem; word-break: break-word; overflow-wrap: anywhere; }
.forum-page .md-body h1,
.forum-page .md-body h2,
.forum-page .md-body h3 { line-height: 1.3; margin: 1.1em 0 0.5em; color: var(--accent-dark); }
.forum-page .md-body h1 { font-size: 1.5rem; }
.forum-page .md-body h2 { font-size: 1.28rem; }
.forum-page .md-body h3 { font-size: 1.1rem; }
.forum-page .md-body p { margin: 0 0 0.9em; }
.forum-page .md-body ul,
.forum-page .md-body ol { margin: 0 0 0.9em; padding-left: 1.4em; }
.forum-page .md-body blockquote { margin: 0 0 0.9em; padding: 8px 14px; border-left: 3px solid var(--accent); background: var(--glass-tint); color: var(--muted); border-radius: 0 10px 10px 0; }
.forum-page .md-body code { background: color-mix(in srgb, var(--ink) 8%, transparent); padding: 2px 6px; border-radius: 6px; font-family: var(--mono); font-size: 0.9em; }
.forum-page .md-body pre { background: #1e1d1b; color: #f4f0e8; padding: 14px 16px; border-radius: 12px; overflow: auto; max-width: 100%; }
.forum-page .md-body pre code { background: none; padding: 0; color: inherit; }
.forum-page .md-body a { color: var(--accent-dark); font-weight: 700; }
.forum-page .md-body hr { border: none; border-top: 1px solid var(--line); margin: 1.2em 0; }

.forum-page .avatar { width: 30px; height: 30px; border-radius: 50%; object-fit: cover; border: 1px solid var(--line); background: var(--bg); flex: none; vertical-align: middle; }
.forum-page .avatar-fallback { display: inline-flex; align-items: center; justify-content: center; position: relative; overflow: hidden; color: var(--accent-dark); font-weight: 800; font-size: 0.85rem; }
.forum-page .avatar-fallback img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.forum-page .author-chip { display: inline-flex; align-items: center; gap: 7px; }
.forum-page .detail-head .avatar,
.forum-page .author-lg .avatar { width: 44px; height: 44px; font-size: 1.1rem; }
.forum-page .author-bio { margin: 6px 0 0; color: var(--muted); font-size: 0.9rem; line-height: 1.6; white-space: pre-wrap; word-break: break-word; }
.forum-page .pet-badge { display: inline-flex; align-items: center; gap: 3px; padding: 2px 8px; border-radius: var(--radius-pill, 999px); background: var(--glass-tint); color: var(--accent-dark); font-size: 0.72rem; font-weight: 700; }
.forum-page a.author-link { text-decoration: none; color: inherit; cursor: pointer; }
.forum-page a.author-link:hover .author { color: var(--accent-dark); text-decoration: underline; }
.forum-page .detail-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap; }
.forum-page .detail-head h2 { font-size: clamp(1.5rem, 3vw, 2.1rem); margin: 0 0 8px; }
.forum-page .replies-title { margin: 8px 0 16px; font-size: 1.1rem; color: var(--accent-dark); }
.forum-page .reply { border-top: 1px solid var(--line); padding: 16px 0; }
.forum-page .reply:first-of-type { border-top: none; }
.forum-page .reply-meta { font-size: 0.84rem; color: var(--muted); margin-bottom: 8px; display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
.forum-page .reply-meta .author { color: var(--accent-dark); font-weight: 700; }
.forum-page .reply-body { white-space: pre-wrap; word-break: break-word; line-height: 1.8; margin: 0; color: var(--ink); }

.forum-page .empty,
.forum-page .error,
.forum-page .loading {
  background: var(--paper);
  border: 1px dashed var(--line-strong);
  border-radius: var(--radius-lg, 20px);
  padding: 32px;
  color: var(--muted);
  line-height: 1.8;
  text-align: center;
}

.forum-page .error { color: var(--danger); border-color: color-mix(in srgb, var(--danger) 40%, transparent); }
.forum-page [hidden] { display: none !important; }

.forum-page #forum-filters {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  width: 100%;
  padding-top: 10px;
  border-top: 1px solid var(--line);
}

.forum-page #forum-filters button {
  background: transparent;
  border: 1px solid transparent;
  color: var(--muted);
  cursor: pointer;
  min-height: 36px;
  padding: 6px 14px;
  border-radius: var(--radius-pill, 999px);
  font: 600 0.88rem/1.4 var(--font-body);
  transition: background-color 160ms var(--ease-apple), color 160ms var(--ease-apple);
}

.forum-page #forum-filters button:hover {
  background: var(--glass-tint);
  color: var(--ink);
}

.forum-page #forum-filters button[aria-pressed="true"] {
  background: var(--accent-btn);
  color: #fff;
}

.forum-page .forum-text {
  background: transparent;
  border: none;
  color: var(--accent-dark);
  cursor: pointer;
  min-height: 36px;
  padding: 6px 8px;
  font: 600 0.9rem/1.5 var(--font-body);
}

.forum-page .forum-text:hover { text-decoration: underline; }
.forum-page .discussion-nav,
.forum-page .writing-head { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
.forum-page .writing-note,
.forum-page #reply-draft { color: var(--muted); font-size: 0.85rem; }
.forum-page #post-preview { background: var(--bg); min-height: 160px; padding: 16px; border-radius: var(--radius-md, 14px); overflow-wrap: anywhere; }
.forum-page #discussion .replies-title { margin: 0; }
.forum-page #discussion .reply-meta .forum-text { margin-left: auto; }
.forum-page #discussion .reply-body,
.forum-page #detail-post { overflow-wrap: anywhere; }
.forum-page #reply-content,
.forum-page #discussion { scroll-margin-top: calc(var(--site-header-h, 72px) + 20px); }

@media (max-width: 650px) {
  .forum-page .forum-intro { display: grid; grid-template-columns: 1fr auto; gap: 10px; }
  .forum-page .forum-intro > div { display: contents; }
  .forum-page .forum-intro .eyebrow,
  .forum-page .forum-intro p { grid-column: 1 / -1; }
  .forum-page #compose-toggle { grid-area: 2 / 2; }
  .forum-page .forum-tools h2 { width: 100%; }
  .forum-page .forum-search { flex: 1; padding: 0 12px; gap: 6px; }
  .forum-page #post-search { font-size: 1rem; }
  .forum-page .post-card,
  .forum-page .panel { padding: 18px; }
  .forum-page .post-meta time { width: 100%; }
}

@media (prefers-reduced-motion: reduce) {
  .forum-page .button,
  .forum-page .post-card,
  .forum-page .like-btn,
  .forum-page .like-btn.liked .like-ic {
    transition: none;
    animation: none;
  }
  .forum-page .post-card:hover { transform: none; }
}
</style>
