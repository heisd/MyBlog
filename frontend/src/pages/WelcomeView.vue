<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import { startPage } from "./welcome.js";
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

  <main class="wrap welcome-page">
    <div class="welcome-head">
      <div class="eyebrow">Project Space</div>
      <h1>欢迎来到 Heisd.Stark</h1>
      <p class="lead">登录后查看项目、参与讨论、发布文章。</p>
    </div>

    <div class="auth-card" id="gate">
      <p id="project-notice" role="status" hidden>请先登录或注册，完成后将自动打开项目。</p>
      <div class="tabs" role="tablist" aria-label="登录或注册">
        <button type="button" data-tab="login" class="active">登录</button>
        <button type="button" data-tab="register">注册</button>
      </div>

      <form id="login-form" class="auth-form" novalidate>
        <label>邮箱
          <input type="email" id="login-email" autocomplete="email" required>
        </label>
        <label>密码
          <input type="password" id="login-password" autocomplete="current-password" required>
        </label>
        <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <div class="cf-holder" id="login-cf"></div>
        <button class="button button-primary" type="submit">登录</button>
        <div class="auth-msg" id="login-msg"></div>
      </form>

      <form id="register-form" class="auth-form" hidden novalidate>
        <label>邮箱
          <input type="email" id="reg-email" placeholder="Gmail / Outlook / QQ / 163" autocomplete="email" required>
        </label>
        <div class="cf-holder" id="reg-cf"></div>
        <label for="reg-code">邮箱验证码</label>
        <div class="code-row">
          <input type="text" id="reg-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6 位验证码" required>
          <button class="button button-secondary" type="button" id="send-code">发送验证码</button>
        </div>
        <div class="auth-msg" id="reg-msg" role="status"></div>
        <label>用户名
          <input type="text" id="reg-username" autocomplete="username" maxlength="20" placeholder="2~20 位中文 / 字母 / 数字 / 下划线" required>
        </label>
        <label>设置密码（≥ 8 位）
          <input type="password" id="reg-password" autocomplete="new-password" required>
        </label>
        <label>确认密码
          <input type="password" id="reg-password2" autocomplete="new-password" required>
        </label>
        <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <button class="button button-primary" type="submit">完成注册</button>
      </form>
    </div>

    <div class="auth-card entered" id="entered" hidden>
      <p class="who" id="who"></p>
      <a class="button button-primary" href="/projects" id="enter-btn">进入项目归档 →</a>
      <div class="entered-links">
        <a class="button button-secondary" href="/forum">进入论坛讨论 →</a>
        <a class="button button-secondary" href="/space">我的空间 ✍</a>
      </div>

      <div class="pay-panel" id="pay-panel" hidden>
        <button type="button" class="pay-toggle" id="pay-toggle">⭐ 开通 / 续费会员</button>
        <div class="pay-body" id="pay-body" hidden>
          <p class="pay-tip">开通会员即可解锁下列权益。扫码付款后点「我已付款」，管理员核对到账后为你开通。</p>

          <table class="perks">
            <thead><tr><th>权益</th><th>普通用户</th><th class="col-vip">会员</th></tr></thead>
            <tbody>
              <tr><td>浏览项目归档</td><td class="yes">✓</td><td class="yes col-vip">✓</td></tr>
              <tr><td>查看项目正文 / 演示视频</td><td class="yes">✓</td><td class="yes col-vip">✓</td></tr>
              <tr><td>新账号只读浏览私有仓库源码</td><td class="no">—</td><td class="yes col-vip">✓</td></tr>
              <tr><td>悬浮 AI 助手</td><td class="no">—</td><td class="yes col-vip">✓</td></tr>
              <tr><td>优先解答 / 后续新功能</td><td class="no">—</td><td class="yes col-vip">✓</td></tr>
            </tbody>
          </table>

          <div class="plans" id="plans"></div>
          <div class="qr-row" id="qr-row">
            <figure class="qr" data-qr><img id="qr-wechat" alt="微信收款码" /><figcaption id="cap-wechat">微信扫码</figcaption></figure>
            <figure class="qr" data-qr><img id="qr-alipay" alt="支付宝收款码" /><figcaption id="cap-alipay">支付宝扫码</figcaption></figure>
          </div>
          <p class="qr-empty" id="qr-empty" hidden>收款码尚未配置。请联系管理员获取付款方式。</p>
          <p class="pay-note">付款时请在备注里填写你的登录邮箱，便于核对。</p>
          <input type="text" id="pay-remark" placeholder="可填：付款金额 / 订单号 / 留言（选填）" autocomplete="off" />
          <button type="button" class="button button-primary" id="pay-done">我已付款，通知管理员</button>
          <p class="pay-msg" id="pay-msg"></p>
        </div>
      </div>

      <p class="entered-logout"><button type="button" id="logout-btn" class="button button-secondary">退出登录</button></p>
    </div>
    <a class="admin-entry" href="/admin-login">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 2 4 5v6c0 5 4 9 8 11 4-2 8-6 8-11V5Z"/><path d="m8.5 11.5 2.5 2.5 5-5"/></svg>
      管理员登录 <span aria-hidden="true">→</span>
    </a>
  </main>
  <SiteFooter />
</template>

<style>
body.leaving {
  opacity: 0;
  transition: opacity 320ms var(--ease-apple);
}

.welcome-page {
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
  padding:
    clamp(28px, 6vh, 56px)
    max(var(--gutter, 20px), env(safe-area-inset-right))
    clamp(40px, 6vh, 64px)
    max(var(--gutter, 20px), env(safe-area-inset-left));
  flex: 1 0 auto;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.welcome-head {
  margin-bottom: 22px;
  text-align: center;
}

.welcome-page .eyebrow {
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--accent-dark);
  font-size: 0.76rem;
  font-weight: 700;
  margin-bottom: 10px;
}

.welcome-page h1 {
  margin: 0 0 10px;
  font-size: clamp(1.75rem, 4.2vw, 2.5rem);
  line-height: 1.18;
}

.welcome-page .lead {
  margin: 0 auto;
  color: var(--muted);
  max-width: 42ch;
  line-height: 1.7;
  font-size: 0.98rem;
}

.welcome-page .auth-card {
  background: var(--glass-popover);
  backdrop-filter: blur(18px) saturate(160%);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  border: 1px solid var(--line);
  border-radius: var(--radius-xl, 24px);
  box-shadow: var(--glass-highlight), var(--shadow);
  padding: clamp(20px, 3.5vw, 28px);
}

.welcome-page #project-notice {
  margin: 0 0 16px;
  padding: 10px 14px;
  border-radius: var(--radius-md, 14px);
  background: var(--glass-tint);
  color: var(--accent-dark);
  line-height: 1.55;
  text-align: center;
  font-size: 0.9rem;
  font-weight: 600;
}

/* Apple Segmented Control */
.welcome-page .tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  background: color-mix(in srgb, var(--ink) 6%, transparent);
  padding: 4px;
  border-radius: var(--radius-md, 14px);
  margin-bottom: 22px;
}

.welcome-page .tabs button {
  min-height: 40px;
  border: none;
  background: transparent;
  padding: 8px 12px;
  border-radius: 10px;
  font: inherit;
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--muted);
  cursor: pointer;
  transition: background-color 180ms var(--ease-apple), color 180ms var(--ease-apple), box-shadow 180ms var(--ease-apple);
}

.welcome-page .tabs button.active {
  background: var(--card);
  color: var(--ink);
  box-shadow: var(--shadow-sm);
}

.welcome-page .auth-form {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 14px;
}

.welcome-page #register-form .button-primary {
  scroll-margin-bottom: 28px;
}

.welcome-page [hidden] {
  display: none !important;
}

.welcome-page .auth-form label {
  font-weight: 650;
  font-size: 0.9rem;
  color: var(--ink);
  display: grid;
  gap: 6px;
}

.welcome-page .auth-form input[type="email"],
.welcome-page .auth-form input[type="password"],
.welcome-page .auth-form input[type="text"]:not(.hp) {
  width: 100%;
  min-height: var(--touch-min, 44px);
  padding: 10px 14px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--card);
  color: var(--ink);
  font: inherit;
  font-size: 1rem;
  transition: border-color 160ms var(--ease-apple), box-shadow 160ms var(--ease-apple);
}

.welcome-page .auth-form input:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: var(--focus-ring);
}

.welcome-page .code-row {
  display: flex;
  gap: 10px;
}

.welcome-page .code-row input {
  flex: 1;
  min-width: 0;
}

.welcome-page .auth-form .cf-holder:empty,
.welcome-page .auth-form .auth-msg:empty {
  display: none;
}

.welcome-page .auth-form .auth-msg {
  overflow-wrap: anywhere;
}

.welcome-page #send-code {
  min-height: var(--touch-min, 44px);
  padding: 10px 16px;
  color: var(--accent-dark);
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 12px;
  white-space: nowrap;
}

.welcome-page .hp {
  position: absolute;
  left: -9999px;
  top: -9999px;
  width: 1px;
  height: 1px;
  opacity: 0;
}

.welcome-page .button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 46px;
  padding: 12px 22px;
  border-radius: var(--radius-pill, 999px);
  border: 1px solid transparent;
  cursor: pointer;
  font: inherit;
  font-weight: 700;
  text-decoration: none;
  transition:
    transform 180ms var(--ease-apple),
    box-shadow 180ms var(--ease-apple),
    background-color 180ms var(--ease-apple);
}

.welcome-page .button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.welcome-page .auth-msg {
  min-height: 20px;
  font-size: 0.9rem;
  line-height: 1.6;
  color: var(--muted);
}

.welcome-page .auth-msg.error { color: var(--danger); }
.welcome-page .auth-msg.success { color: var(--success); }

.welcome-page .cf-holder { min-height: 0; }

.welcome-page .entered {
  text-align: center;
}

.welcome-page .entered .who {
  color: var(--muted);
  margin: 0 0 18px;
}

.welcome-page .entered-links {
  margin-top: 12px;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: center;
}

.welcome-page .entered-logout {
  margin: 16px 0 0;
}

.welcome-page .entered .button {
  width: 100%;
  max-width: 320px;
}

.welcome-page .pay-panel {
  margin-top: 20px;
  text-align: left;
}

.welcome-page .pay-toggle {
  width: 100%;
  min-height: var(--touch-min, 44px);
  padding: 12px 16px;
  border-radius: var(--radius-md, 14px);
  cursor: pointer;
  background: var(--glass-tint);
  border: 1px solid color-mix(in srgb, var(--accent) 26%, transparent);
  color: var(--accent-dark);
  font: inherit;
  font-weight: 700;
  transition: background-color 160ms var(--ease-apple);
}

.welcome-page .pay-toggle:hover {
  background: var(--glass-tint-hover);
}

.welcome-page .pay-body {
  margin-top: 14px;
  padding: 18px;
  border: 1px solid var(--line);
  border-radius: var(--radius-md, 14px);
  background: var(--card);
  display: grid;
  gap: 14px;
  animation: pay-in 240ms var(--ease-apple);
}

@keyframes pay-in {
  from { opacity: 0; transform: translateY(-6px); }
  to { opacity: 1; transform: none; }
}

.welcome-page .pay-tip {
  margin: 0;
  color: var(--muted);
  font-size: 0.9rem;
  line-height: 1.7;
}

.welcome-page .perks {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
  border: 1px solid var(--line);
  border-radius: 12px;
  overflow: hidden;
}

.welcome-page .perks th,
.welcome-page .perks td {
  padding: 9px 10px;
  text-align: center;
  border-bottom: 1px solid var(--line);
}

.welcome-page .perks thead th {
  background: color-mix(in srgb, var(--bg) 70%, var(--card));
  color: var(--ink);
  font-weight: 700;
}

.welcome-page .perks tbody td:first-child,
.welcome-page .perks thead th:first-child {
  text-align: left;
  color: var(--ink);
}

.welcome-page .perks tbody tr:last-child td {
  border-bottom: none;
}

.welcome-page .perks .col-vip {
  background: var(--glass-tint);
}

.welcome-page .perks thead .col-vip {
  color: var(--accent-dark);
}

.welcome-page .perks .yes { color: var(--success); font-weight: 800; }
.welcome-page .perks .no { color: var(--muted); opacity: 0.5; }

.welcome-page .plans {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.welcome-page .plan {
  flex: 1 1 96px;
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 12px 8px;
  text-align: center;
  cursor: pointer;
  background: var(--card);
  transition: border-color 160ms var(--ease-apple), background-color 160ms var(--ease-apple), box-shadow 160ms var(--ease-apple);
}

.welcome-page .plan:hover { border-color: var(--accent); }
.welcome-page .plan.active {
  border-color: var(--accent);
  background: var(--glass-tint);
  box-shadow: var(--focus-ring);
}

.welcome-page .plan .p-months { font-weight: 700; color: var(--ink); }
.welcome-page .plan .p-price { color: var(--accent-dark); font-weight: 700; font-variant-numeric: tabular-nums; margin-top: 4px; }

.welcome-page .qr-row { display: flex; gap: 16px; flex-wrap: wrap; justify-content: center; }
.welcome-page .qr { margin: 0; text-align: center; }
.welcome-page .qr img {
  width: 156px;
  height: 156px;
  object-fit: contain;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: #fff;
  padding: 6px;
}
.welcome-page .qr figcaption { margin-top: 6px; color: var(--muted); font-size: 0.84rem; font-weight: 600; }
.welcome-page .qr-empty { color: var(--muted); font-size: 0.86rem; text-align: center; line-height: 1.7; }
.welcome-page .pay-note { margin: 0; color: var(--accent-dark); font-size: 0.88rem; font-weight: 650; }

.welcome-page #pay-remark {
  width: 100%;
  min-height: var(--touch-min, 44px);
  padding: 10px 14px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--card);
  color: var(--ink);
  font: inherit;
}

.welcome-page #pay-remark:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: var(--focus-ring);
}

.welcome-page .pay-msg { min-height: 18px; font-size: 0.9rem; line-height: 1.6; margin: 0; color: var(--muted); }
.welcome-page .pay-msg.error { color: var(--danger); }
.welcome-page .pay-msg.success { color: var(--success); }
.welcome-page .member-good { color: var(--success); font-weight: 700; }

.welcome-page .admin-entry {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  margin: 16px auto 0;
  min-height: var(--touch-min, 44px);
  padding: 6px 14px;
  border-radius: var(--radius-pill, 999px);
  font-weight: 600;
  font-size: 0.9rem;
  color: var(--muted);
  text-decoration: none;
  transition: color 160ms var(--ease-apple), background-color 160ms var(--ease-apple);
}

.welcome-page .admin-entry:hover {
  color: var(--accent-dark);
  background: var(--glass-tint);
}

@media (max-height: 760px) {
  .welcome-page { padding-top: 16px; padding-bottom: 28px; }
  .welcome-head { margin-bottom: 14px; }
  .welcome-page .auth-card { padding: 18px; }
  .welcome-page .tabs { margin-bottom: 14px; }
  .welcome-page .auth-form { gap: 10px; }
}

@media (prefers-reduced-motion: reduce) {
  body.leaving,
  .welcome-page .button,
  .welcome-page .pay-body {
    transition: none;
    animation: none;
  }
}
</style>
