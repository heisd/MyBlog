<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import { startPage } from "./contact.js";
import SiteHeader from "../components/SiteHeader.vue";
import SiteFooter from "../components/SiteFooter.vue";

const CONTACT_TITLE = "联系 | Heisd.Stark";
const CONTACT_DESCRIPTION = "欢迎就机器人与人工智能方向进行交流。可通过邮件或在线留言联系 Heisd.Stark。";
const previousTitle = document.title;
const descriptionMeta = document.querySelector('meta[name="description"]');
const previousDescription = descriptionMeta ? descriptionMeta.getAttribute("content") : null;

let stop = () => {};
onMounted(() => {
  document.title = CONTACT_TITLE;
  if (descriptionMeta) descriptionMeta.setAttribute("content", CONTACT_DESCRIPTION);
  stop = startPage() || (() => {});
});
onBeforeUnmount(() => {
  document.title = previousTitle;
  if (descriptionMeta && previousDescription !== null) {
    descriptionMeta.setAttribute("content", previousDescription);
  }
  stop();
});
</script>

<template>
  <SiteHeader />

  <main class="section contact-page">
    <div class="section-head">
      <div class="section-kicker">Contact</div>
      <h1>联系</h1>
      <p class="section-desc">如希望讨论教育人形机器人、AI 辅助开发，或一项具体的项目合作，请在下方留言。提交后，消息将发送至邮箱，并会尽快回复。</p>
    </div>

    <div class="layout">
      <section class="panel">
        <h2>发送消息</h2>
        <p class="panel-intro">带 <strong>*</strong> 的为必填项。</p>
        <form id="contact-form" novalidate>
          <div class="field">
            <label for="name">你的称呼 <span class="req">*</span></label>
            <input id="name" name="name" type="text" maxlength="120" autocomplete="name" required>
          </div>
          <div class="field">
            <label for="email">你的邮箱 <span class="hint">（选填）</span></label>
            <input id="email" name="email" type="email" maxlength="200" autocomplete="email">
          </div>
          <div class="field">
            <label for="message">留言内容 <span class="req">*</span></label>
            <textarea id="message" name="message" maxlength="5000" required></textarea>
          </div>
          <button class="button button-primary" id="submit-btn" type="submit">发送留言</button>
          <div id="status" class="status"></div>
        </form>
      </section>

      <aside class="panel">
        <h2>直接联系</h2>
        <p class="panel-intro">也可以直接发送邮件。</p>
        <ul class="info-list">
          <li>
            <div class="label">邮箱</div>
            <a class="value" href="mailto:2284610019@qq.com">2284610019@qq.com</a>
          </li>
          <li>
            <div class="label">关于</div>
            <div class="value">我是一名做机器人控制、计算机视觉与 AI 辅助开发的学生，用这个站点记录项目和学习。</div>
          </li>
        </ul>
      </aside>
    </div>
  </main>
  <SiteFooter />
</template>

<style>
.contact-page {
  flex: 1 0 auto;
  width: 100%;
  max-width: var(--page-max, 1120px);
  margin: 0 auto;
  padding:
    clamp(36px, 6vw, 64px)
    max(var(--gutter, 24px), env(safe-area-inset-right))
    clamp(56px, 7vw, 88px)
    max(var(--gutter, 24px), env(safe-area-inset-left));
}

.contact-page .section-head {
  display: grid;
  gap: 12px;
  margin-bottom: clamp(28px, 4vw, 40px);
}

.contact-page .section-kicker {
  color: var(--accent-dark);
  text-transform: uppercase;
  letter-spacing: 0.18em;
  font-size: 0.76rem;
  font-weight: 700;
}

.contact-page h1 {
  margin: 0;
  font-size: clamp(2.1rem, 4.2vw, 3.2rem);
  line-height: 1.12;
}

.contact-page .section-desc {
  margin: 0;
  color: var(--muted);
  line-height: 1.85;
  max-width: var(--prose-max, 66ch);
  font-size: 1.04rem;
}

.contact-page .layout {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  gap: 22px;
  align-items: start;
}

.contact-page .panel {
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: var(--radius-xl, 24px);
  box-shadow: var(--glass-highlight), var(--shadow);
  padding: clamp(24px, 3.2vw, 32px);
}

.contact-page .panel h2 {
  margin: 0 0 6px;
  font-size: 1.28rem;
}

.contact-page .panel-intro {
  margin: 0 0 22px;
  color: var(--muted);
  line-height: 1.7;
  font-size: 0.94rem;
}

.contact-page .req {
  color: var(--accent-dark);
}

.contact-page .field {
  display: grid;
  gap: 7px;
  margin-bottom: 18px;
}

.contact-page .field label {
  font-weight: 650;
  font-size: 0.92rem;
  color: var(--ink);
}

.contact-page .field .hint {
  font-size: 0.82rem;
  color: var(--muted);
  font-weight: 400;
}

.contact-page .field input,
.contact-page .field textarea {
  width: 100%;
  min-height: var(--touch-min, 44px);
  padding: 11px 14px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--card);
  color: var(--ink);
  font-family: inherit;
  font-size: 1rem;
  transition: border-color 160ms var(--ease-apple), box-shadow 160ms var(--ease-apple);
}

.contact-page .field input:focus,
.contact-page .field textarea:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: var(--focus-ring);
}

.contact-page .field textarea {
  min-height: 164px;
  resize: vertical;
  line-height: 1.75;
}

.contact-page .button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 46px;
  padding: 12px 26px;
  border-radius: var(--radius-pill, 999px);
  cursor: pointer;
  font-family: inherit;
  font-weight: 700;
  font-size: 0.98rem;
  transition: transform 180ms var(--ease-apple), box-shadow 180ms var(--ease-apple), opacity 160ms ease;
}

.contact-page .button:focus-visible {
  outline: 2.5px solid color-mix(in srgb, var(--accent) 65%, transparent);
  outline-offset: 3px;
}

.contact-page .button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.contact-page .status {
  margin-top: 18px;
  padding: 14px 16px;
  border-radius: var(--radius-md, 14px);
  line-height: 1.7;
  display: none;
  font-size: 0.94rem;
}

.contact-page .status.show { display: block; }

.contact-page .status.success {
  background: color-mix(in srgb, var(--success) 10%, transparent);
  border: 1px solid color-mix(in srgb, var(--success) 32%, transparent);
  color: var(--success);
}

.contact-page .status.error,
.contact-page .status.info {
  background: var(--glass-tint);
  border: 1px solid color-mix(in srgb, var(--accent) 30%, transparent);
  color: var(--accent-dark);
}

.contact-page .status a {
  color: var(--accent-dark);
  font-weight: 700;
}

.contact-page .info-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
}

.contact-page .info-list li {
  padding: 16px 0;
  border-top: 1px solid var(--line);
}

.contact-page .info-list li:first-child {
  border-top: none;
  padding-top: 0;
}

.contact-page .info-list li:last-child {
  padding-bottom: 0;
}

.contact-page .info-list .label {
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.14em;
  color: var(--accent-dark);
  font-weight: 700;
  margin-bottom: 5px;
}

.contact-page .info-list .value {
  color: var(--muted);
  line-height: 1.75;
  overflow-wrap: anywhere;
}

.contact-page .info-list a.value {
  color: var(--ink);
  font-weight: 650;
  text-decoration: none;
}

.contact-page .info-list a.value:hover {
  color: var(--accent-dark);
  text-decoration: underline;
}

@media (max-width: 860px) {
  .contact-page .layout { grid-template-columns: minmax(0, 1fr); }
}
</style>
