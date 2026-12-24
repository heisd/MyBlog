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

  <main class="wrap interior-page messages-page">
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
      <div class="dm-head">
        <div class="eyebrow">Direct Messages</div>
        <h1>私信</h1>
        <p class="lead">与互相关注的朋友一对一交流。</p>
      </div>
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
.messages-page {
  max-width: var(--narrow-max, 980px);
  margin: 0 auto;
  padding-top: clamp(28px, 4.5vw, 44px);
  padding-bottom: clamp(48px, 6vw, 72px);
}

.messages-page .panel {
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: var(--radius-xl, 24px);
  box-shadow: var(--glass-highlight), var(--shadow);
  padding: clamp(22px, 3vw, 28px);
  margin-bottom: 20px;
}

.messages-page .button {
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
  transition: transform 180ms var(--ease-apple), box-shadow 180ms var(--ease-apple);
}

.messages-page .button:disabled { opacity: 0.55; cursor: not-allowed; }
.messages-page .msg { min-height: 18px; font-size: 0.92rem; line-height: 1.6; color: var(--muted); }
.messages-page .form-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }

.messages-page .dm-head { margin-bottom: 20px; }
.messages-page .eyebrow {
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--accent-dark);
  font-size: 0.76rem;
  font-weight: 700;
  margin-bottom: 8px;
}
.messages-page h1 { margin: 0 0 6px; font-size: clamp(1.9rem, 4vw, 2.6rem); line-height: 1.12; }
.messages-page .lead { color: var(--muted); margin: 0; line-height: 1.7; }

/* Apple Messages-inspired Split View Layout */
.messages-page .dm-layout {
  display: grid;
  grid-template-columns: minmax(256px, 33%) minmax(0, 1fr);
  gap: 16px;
  align-items: start;
}

.messages-page .dm-layout > * { min-width: 0; overflow-wrap: anywhere; }

.messages-page .conv-list {
  background: var(--glass-popover);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid var(--line);
  border-radius: var(--radius-xl, 24px);
  box-shadow: var(--glass-highlight), var(--shadow);
  overflow: hidden;
  max-height: 70dvh;
  overflow-y: auto;
}

.messages-page .conv {
  display: flex;
  gap: 10px;
  align-items: center;
  padding: 13px 16px;
  border-bottom: 1px solid var(--line);
  cursor: pointer;
  transition: background-color 140ms var(--ease-apple);
}

.messages-page .conv:last-child { border-bottom: none; }
.messages-page .conv:hover { background: var(--glass-tint); }
.messages-page .conv.active { background: var(--glass-tint-hover); }
.messages-page .conv .ci { flex: 1; min-width: 0; }
.messages-page .conv .cname { font-weight: 700; color: var(--ink); display: flex; justify-content: space-between; flex-wrap: wrap; gap: 6px; }
.messages-page .conv .cname .t { font-size: 0.74rem; font-variant-numeric: tabular-nums; color: var(--muted); font-weight: 400; white-space: nowrap; }
.messages-page .conv .clast { color: var(--muted); font-size: 0.85rem; margin-top: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.messages-page .unread-dot { background: var(--accent-btn); color: #fff; border-radius: var(--radius-pill, 999px); font-size: 0.72rem; font-weight: 800; padding: 1px 7px; margin-left: 6px; }

.messages-page .avatar { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; border: 1px solid var(--line); background: var(--bg); flex: none; }
.messages-page .avatar-sm { width: 30px; height: 30px; }

.messages-page .thread {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: var(--radius-xl, 24px);
  box-shadow: var(--glass-highlight), var(--shadow);
  display: flex;
  flex-direction: column;
  min-height: 60dvh;
  max-height: 74dvh;
  overflow: hidden;
}

.messages-page .thread-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--line);
  background: var(--glass-bg);
}

.messages-page .thread-head a { color: var(--ink); font-weight: 750; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; }
.messages-page .thread-head a:hover { color: var(--accent-dark); }

.messages-page .thread-body {
  flex: 1;
  overflow-y: auto;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: color-mix(in srgb, var(--bg) 55%, var(--card));
}

.messages-page .bubble {
  flex-shrink: 0;
  max-width: 78%;
  padding: 10px 14px;
  border-radius: 18px;
  line-height: 1.6;
  font-size: 0.96rem;
  white-space: pre-wrap;
  word-break: break-word;
}

.messages-page .bubble.them { align-self: flex-start; background: var(--card); border: 1px solid var(--line); border-bottom-left-radius: 6px; }
.messages-page .bubble.me { align-self: flex-end; background: var(--accent-btn); color: #fff; border-bottom-right-radius: 6px; }
.messages-page .bubble .bt { display: block; font-size: 0.76rem; opacity: 0.85; margin-top: 4px; font-variant-numeric: tabular-nums; }
.messages-page .bubble .bact { cursor: pointer; margin-left: 8px; }
.messages-page .bubble .bact:hover { text-decoration: underline; }

.messages-page .dm-notice { padding: 14px 16px; border-top: 1px solid var(--line); background: var(--card); color: var(--muted); text-align: center; font-size: 0.9rem; line-height: 1.6; }
.messages-page .dm-notice a { color: var(--accent-dark); font-weight: 700; text-decoration: none; }
.messages-page .day-sep { align-self: center; margin: 6px 0; padding: 3px 12px; border-radius: var(--radius-pill, 999px); background: color-mix(in srgb, var(--ink) 8%, transparent); color: var(--muted); font-size: 0.74rem; }
.messages-page .typing-ind { padding: 6px 16px; color: var(--muted); font-size: 0.85rem; font-style: italic; }
.messages-page .typing-ind .dots span { animation: blink 1.2s infinite; }
.messages-page .typing-ind .dots span:nth-child(2) { animation-delay: 0.2s; }
.messages-page .typing-ind .dots span:nth-child(3) { animation-delay: 0.4s; }
@keyframes blink { 0%,80%,100%{opacity:0.2} 40%{opacity:1} }

.messages-page .thread-foot {
  display: flex;
  gap: 8px;
  padding: 12px 14px;
  border-top: 1px solid var(--line);
  background: var(--card);
}

.messages-page .thread-foot textarea {
  flex: 1;
  min-width: 0;
  padding: 10px 14px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--card);
  color: var(--ink);
  font: inherit;
  resize: none;
  min-height: var(--touch-min, 44px);
  max-height: 140px;
}

.messages-page .thread-foot textarea:focus { outline: none; border-color: var(--accent); box-shadow: var(--focus-ring); }

.messages-page .empty,
.messages-page .error,
.messages-page .loading { color: var(--muted); line-height: 1.8; text-align: center; padding: 32px; }
.messages-page .error { color: var(--danger); }
.messages-page .placeholder { display: flex; align-items: center; justify-content: center; flex: 1; color: var(--muted); text-align: center; padding: 30px; }
.messages-page [hidden] { display: none !important; }

@media (max-width: 760px) {
  .messages-page .dm-layout { grid-template-columns: minmax(0, 1fr); }
  .messages-page .conv-list { max-height: 26dvh; }
  .messages-page .thread { min-height: 45dvh; max-height: 62dvh; }
  .messages-page .thread:has(#thread-placeholder) { min-height: 160px; }
}
</style>
