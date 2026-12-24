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

  <main class="wrap interior-page space-page">
    <section class="space-intro">
      <div>
        <div class="eyebrow">My Space</div>
        <h1>我的空间</h1>
        <p><span class="phrase">草稿仅自己可见，</span><span class="phrase">发布后可在论坛分享。</span></p>
      </div>
      <button type="button" class="button button-primary" id="new-btn" hidden>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 16 17 3l4 4-13 13-5 1zM14 6l4 4"/></svg>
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
.space-page {
  max-width: var(--narrow-max, 980px);
  margin: 0 auto;
  padding-top: clamp(32px, 5vw, 50px);
  padding-bottom: clamp(56px, 7vw, 84px);
}

.space-page .space-intro {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 18px;
  margin-bottom: 26px;
}

.space-page .space-intro .eyebrow {
  font: 700 0.76rem var(--font-heading);
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--accent-dark);
}

.space-page .space-intro h1 {
  margin: 8px 0;
  font-size: clamp(2rem, 4vw, 2.7rem);
  line-height: 1.12;
}

.space-page .space-intro p {
  margin: 0;
  line-height: 1.75;
  font-size: 0.96rem;
  color: var(--muted);
}

.space-page #profile-panel {
  background: linear-gradient(130deg, var(--card) 55%, color-mix(in srgb, var(--accent) 7%, var(--card)));
  padding: clamp(22px, 3vw, 28px);
  margin-bottom: 28px;
}

.space-page #profile-avatar {
  display: flex;
  border-radius: 50%;
  box-shadow: 0 0 0 3px var(--card), 0 0 0 4px var(--line);
}

.space-page .profile-head .pinfo { min-width: 0; overflow-wrap: anywhere; flex: 1 1 220px; }
.space-page .profile-head .pname { color: var(--ink); font-size: 1.32rem; font-weight: 800; }
.space-page .profile-head .pbio { font-size: 0.94rem; margin: 4px 0 0; color: var(--muted); line-height: 1.7; white-space: pre-wrap; word-break: break-word; }

.space-page .like-history { margin-bottom: 32px; }
.space-page .history-head,
.space-page .history-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.space-page .history-head { flex-wrap: wrap; margin-bottom: 14px; }
.space-page .history-head h2 { margin: 0; font-size: 1.16rem; }

/* Apple Segmented Switch */
.space-page .history-switch {
  display: flex;
  gap: 3px;
  padding: 4px;
  border-radius: var(--radius-md, 14px);
  background: color-mix(in srgb, var(--ink) 6%, transparent);
}

.space-page .history-switch button {
  min-height: 36px;
  padding: 6px 14px;
  border: none;
  color: var(--muted);
  background: transparent;
  border-radius: 10px;
  font: 650 0.88rem var(--font-body);
  cursor: pointer;
  transition: background-color 160ms var(--ease-apple), color 160ms var(--ease-apple);
}

.space-page .history-switch button[aria-pressed="true"] {
  background: var(--card);
  color: var(--ink);
  box-shadow: var(--shadow-sm);
}

.space-page .history-switch b { margin-left: 4px; font-variant-numeric: tabular-nums; color: var(--accent-dark); }

.space-page .history-list {
  overflow: auto;
  max-height: 20rem;
  padding: 0 20px;
  background: var(--card);
  color: var(--muted);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg, 20px);
  box-shadow: var(--shadow-sm);
}

.space-page .history-list p { text-align: center; font-size: 0.94rem; padding: 10px 0; }
.space-page .history-list p a,
.space-page .history-list button[data-retry] { color: var(--accent-dark); font: inherit; background: none; border: 0; cursor: pointer; text-decoration: underline; }
.space-page .history-row { padding: 14px 0; }
.space-page .history-row + .history-row { border-top: 1px solid var(--line); }
.space-page .history-row a { color: var(--ink); text-decoration: none; overflow-wrap: anywhere; line-height: 1.6; }
.space-page .history-row a:hover strong { color: var(--accent-dark); text-decoration: underline; }
.space-page .history-row small { color: var(--muted); display: block; margin-top: 3px; }
.space-page .history-row .like-control { flex: none; max-width: 8rem; }
.space-page .history-row .like-action[aria-pressed="true"] { background: transparent; border-color: var(--line); color: var(--accent-dark); }

.space-page .space-columns {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  gap: 24px;
  overflow-wrap: anywhere;
}

.space-page .space-columns h2 {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 14px;
  font-size: 1.16rem;
}

.space-page #post-count:not(:empty) {
  font: 600 0.82rem var(--font-body);
  font-variant-numeric: tabular-nums;
  padding: 2px 10px;
  background: var(--glass-tint);
  border-radius: var(--radius-pill, 999px);
  color: var(--accent-dark);
}

.space-page .space-columns h2 a {
  margin-left: auto;
  color: var(--accent-dark);
  font-size: 0.88rem;
  text-decoration: none;
}

.space-page .space-columns h2 a:hover { text-decoration: underline; }

.space-page .space-columns .empty {
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 8px;
  min-height: 210px;
  padding: 24px;
  border-style: solid;
  font-size: 0.92rem;
  line-height: 1.6;
}

.space-page .space-columns .empty span { text-wrap: balance; }
.space-page .space-columns .empty strong { font-size: 1.04rem; color: var(--ink); }
.space-page .space-columns .empty svg { width: 68px; height: 60px; color: var(--accent-dark); margin-bottom: 4px; }

.space-page .button {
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

.space-page .button:disabled { opacity: 0.55; cursor: not-allowed; }
.space-page .button-ghost { background: none; padding: 8px 12px; color: var(--muted); font-size: 0.88rem; }
.space-page .button-ghost:hover { color: var(--accent-dark); background: var(--glass-tint); }
.space-page .button-danger { color: var(--danger); }

.space-page .panel {
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: var(--radius-xl, 24px);
  box-shadow: var(--glass-highlight), var(--shadow);
  padding: clamp(20px, 3vw, 26px);
  margin-bottom: 20px;
}

.space-page .panel h2 { margin: 0 0 14px; font-size: 1.24rem; }
.space-page .field { display: grid; gap: 6px; margin-bottom: 14px; }
.space-page .field label { font-weight: 650; font-size: 0.92rem; }
.space-page .field input,
.space-page .field textarea {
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
.space-page .field textarea { min-height: 230px; line-height: 1.75; font-family: var(--mono); font-size: 0.94rem; }
.space-page .field input:focus,
.space-page .field textarea:focus { outline: none; border-color: var(--accent); box-shadow: var(--focus-ring); }

.space-page .md-toolbar { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
.space-page .md-toolbar button {
  min-height: 36px;
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--ink);
  border-radius: 10px;
  padding: 6px 12px;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 650;
  cursor: pointer;
  transition: border-color 140ms var(--ease-apple), color 140ms var(--ease-apple), background-color 140ms var(--ease-apple);
}
.space-page .md-toolbar button:hover { border-color: var(--accent); color: var(--accent-dark); background: var(--glass-tint); }

.space-page .editor-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.space-page .editor-grid .pane-label { font-size: 0.82rem; color: var(--muted); font-weight: 700; margin: 0 0 6px; }
.space-page .preview { border: 1px solid var(--line); border-radius: 12px; padding: 14px 16px; background: var(--card); min-height: 230px; overflow: auto; }

.space-page .form-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-top: 16px; }
.space-page .msg { min-height: 18px; font-size: 0.9rem; line-height: 1.6; color: var(--muted); }
.space-page .msg.error { color: var(--danger); }
.space-page .msg.success { color: var(--success); }

.space-page .md-body { line-height: 1.85; color: var(--ink); word-break: break-word; }
.space-page .md-body h1,
.space-page .md-body h2,
.space-page .md-body h3 { line-height: 1.3; margin: 1.1em 0 0.5em; color: var(--accent-dark); }
.space-page .md-body h1 { font-size: 1.5rem; }
.space-page .md-body h2 { font-size: 1.28rem; }
.space-page .md-body h3 { font-size: 1.1rem; }
.space-page .md-body p { margin: 0 0 0.9em; }
.space-page .md-body ul,
.space-page .md-body ol { margin: 0 0 0.9em; padding-left: 1.4em; }
.space-page .md-body blockquote { margin: 0 0 0.9em; padding: 8px 14px; border-left: 3px solid var(--accent); background: var(--glass-tint); color: var(--muted); border-radius: 0 10px 10px 0; }
.space-page .md-body code { background: color-mix(in srgb, var(--ink) 8%, transparent); padding: 2px 6px; border-radius: 6px; font-family: var(--mono); font-size: 0.9em; }
.space-page .md-body pre { background: #1e1d1b; color: #f4f0e8; padding: 14px 16px; border-radius: 12px; overflow: auto; }
.space-page .md-body pre code { background: none; padding: 0; color: inherit; }
.space-page .md-body a { color: var(--accent-dark); font-weight: 700; }
.space-page .md-body hr { border: none; border-top: 1px solid var(--line); margin: 1.2em 0; }
.space-page .md-empty { color: var(--muted); }

.space-page .avatar { width: 44px; height: 44px; border-radius: 50%; object-fit: cover; border: 1px solid var(--line); background: var(--bg); flex: none; }
.space-page .avatar-fallback { display: inline-flex; align-items: center; justify-content: center; color: #fff; background: var(--accent-btn); font-weight: 800; }
.space-page .profile-head { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.space-page .profile-head .avatar { width: 64px; height: 64px; font-size: 1.5rem; }
.space-page .profile-edit { margin-top: 18px; border-top: 1px solid var(--line); padding-top: 18px; }
.space-page .avatar-row { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; margin-bottom: 14px; }
.space-page .avatar-row .avatar { width: 72px; height: 72px; font-size: 1.7rem; }

.space-page #feed .post-card { cursor: pointer; transition: transform 180ms var(--ease-apple), box-shadow 180ms var(--ease-apple), border-color 180ms var(--ease-apple); }
.space-page #feed .post-card:hover { transform: translateY(-2px); border-color: var(--line-strong); box-shadow: var(--glass-highlight), var(--shadow-lg); }
.space-page a.author-link { text-decoration: none; color: inherit; display: inline-flex; align-items: center; gap: 7px; }
.space-page a.author-link b { color: var(--accent-dark); font-weight: 700; }
.space-page a.author-link:hover b { text-decoration: underline; }
.space-page #feed .avatar { width: 26px; height: 26px; }

.space-page .post-card {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg, 20px);
  box-shadow: var(--glass-highlight), var(--shadow-sm);
  padding: 18px 20px;
  margin-bottom: 14px;
}
.space-page .post-card h3 { margin: 0 0 8px; font-size: 1.18rem; line-height: 1.4; }
.space-page .post-meta { font-size: 0.84rem; color: var(--muted); display: flex; gap: 12px; flex-wrap: wrap; align-items: center; margin-bottom: 10px; }
.space-page .post-excerpt { margin: 0 0 14px; color: var(--muted); line-height: 1.7; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.space-page .badge { display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border-radius: var(--radius-pill, 999px); font-size: 0.78rem; font-weight: 700; }
.space-page .badge.pub { background: color-mix(in srgb, var(--success) 13%, transparent); color: var(--success); }
.space-page .badge.draft { background: color-mix(in srgb, var(--ink) 8%, transparent); color: var(--muted); }
.space-page .card-actions { display: flex; gap: 8px; flex-wrap: wrap; }

.space-page .empty,
.space-page .error,
.space-page .loading {
  background: var(--paper);
  border: 1px dashed var(--line-strong);
  border-radius: var(--radius-lg, 20px);
  padding: 30px;
  color: var(--muted);
  line-height: 1.8;
  text-align: center;
}
.space-page .error { color: var(--danger); border-color: color-mix(in srgb, var(--danger) 40%, transparent); }
.space-page [hidden] { display: none !important; }

@media (max-width: 760px) {
  .space-page .space-columns,
  .space-page .editor-grid { grid-template-columns: minmax(0, 1fr); }
  .space-page #profile-panel { padding: 20px; }
  .space-page .profile-head { gap: 12px; }
  .space-page .profile-head .pinfo { flex: 1 1 100px; }
  .space-page .profile-head .avatar { width: 48px; height: 48px; }
  .space-page #edit-profile-btn { padding: 8px 14px; }
  .space-page .space-columns .empty { min-height: 170px; }
}

@media (max-width: 480px) {
  .space-page .history-switch { width: 100%; }
  .space-page .history-switch button { flex: 1; padding-inline: 6px; }
  .space-page .history-list { padding-inline: 14px; }
  .space-page .history-row .like-control { max-width: 6.8rem; }
  .space-page .history-row .like-action { padding-inline: 8px; }
}
</style>
