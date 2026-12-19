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

  <main class="wrap">
    <div class="eyebrow">Project Space</div>
    <h1>欢迎来到 Heisd.Stark</h1>
    <p class="lead">登录后查看项目、参与讨论、发布文章。</p>

    <div class="auth-card" id="gate">
      <p id="project-notice" role="status" hidden>请先登录或注册，完成后将自动打开项目。</p>
      <div class="tabs">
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
      <p style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;justify-content:center;">
        <a class="button button-secondary" href="/forum">进入论坛讨论 →</a>
        <a class="button button-secondary" href="/space">我的空间 ✍</a>
      </p>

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

      <p style="margin-top:14px;"><button type="button" id="logout-btn" class="button button-secondary">退出登录</button></p>
    </div>
    <a class="admin-entry" href="/admin-login">
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 2 4 5v6c0 5 4 9 8 11 4-2 8-6 8-11V5Z"/><path d="m8.5 11.5 2.5 2.5 5-5"/></svg>
      管理员登录 <span aria-hidden="true">→</span>
    </a>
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
        radial-gradient(circle at top left, color-mix(in srgb, var(--accent) 16%, transparent), transparent 24%),
        radial-gradient(circle at bottom right, rgba(142,67,23,0.1), transparent 26%),
        linear-gradient(180deg, #f8f4ed 0%, var(--bg) 100%);
      min-height: 100vh;
      transition: opacity 400ms ease;
    }
    body.leaving { opacity: 0; }
    .topbar {
      position: sticky; top: 0; z-index: 20;
      backdrop-filter: blur(12px);
      background: rgba(248, 244, 237, 0.78);
      border-bottom: 1px solid rgba(229, 219, 207, 0.9);
    }
    .topbar-inner {
      max-width: 1160px; margin: 0 auto; padding: 18px 24px;
      display: flex; align-items: center; justify-content: space-between; gap: 18px; flex-wrap: wrap;
    }
    .brand { font-weight: 700; color: var(--accent-dark); text-decoration: none; letter-spacing: 0.08em; text-transform: uppercase; font-size: 0.95rem; }
    .nav { display: flex; gap: 16px; flex-wrap: wrap; }
    .nav a { color: var(--muted); text-decoration: none; font-size: 0.96rem; font-weight: 700; }
    .nav a:hover { color: var(--accent-dark); }
    .wrap { max-width: 560px; margin: 0 auto; padding: 28px 20px 48px; flex: 1; }
    .eyebrow { letter-spacing: 0.24em; text-transform: uppercase; color: var(--accent-dark); font-size: 12px; font-weight: 700; margin-bottom: 14px; text-align: center; }
    h1 { margin: 0 0 12px; font-size: clamp(2.2rem, 5vw, 3.2rem); line-height: 1.05; text-align: center; }
    .lead { margin: 0 auto 18px; color: var(--muted); max-width: 46ch; line-height: 1.75; text-align: center; }
    .auth-card {
      background: var(--paper);
      border: 1px solid var(--line);
      border-radius: 24px;
      box-shadow: var(--shadow);
      padding: 22px;
    }
    #project-notice { margin: 0 0 16px; color: var(--accent-dark); line-height: 1.6; text-align: center; font-weight: 600; }
    .tabs { display: flex; gap: 8px; background: var(--bg); padding: 5px; border-radius: 999px; margin-bottom: 22px; }
    .tabs button {
      flex: 1; border: none; background: none; padding: 10px; border-radius: 999px;
      font: inherit; font-weight: 700; color: var(--muted); cursor: pointer;
      transition: background-color 150ms ease, color 150ms ease;
    }
    .tabs button.active { background: #fff; color: var(--accent-dark); box-shadow: 0 4px 12px rgba(68,48,30,0.08); }
    .auth-form { display: grid; gap: 12px; }
    #register-form .button-primary { scroll-margin-bottom: 28px; }
    @media (max-height: 860px) {
      .wrap { padding: 12px 16px 32px; }
      .eyebrow { margin-bottom: 6px; }
      h1 { font-size: 1.75rem; margin-bottom: 8px; }
      .lead { margin-bottom: 12px; font-size: 0.95rem; line-height: 1.6; }
      .auth-card { padding: 14px; }
      .tabs { margin-bottom: 12px; }
      .auth-form { gap: 8px; }
      .auth-form input[type="email"],
      .auth-form input[type="password"],
      .auth-form input[type="text"]:not(.hp) { padding: 9px 12px; }
      #reg-apply { font-size: 0.8rem; line-height: 1.45; }
      .button { padding: 11px 16px; }
    }
    [hidden] { display: none !important; }
    .auth-form label { font-weight: 700; font-size: 0.92rem; display: grid; gap: 6px; }
    .auth-form input[type="email"],
    .auth-form input[type="password"],
    .auth-form input[type="text"]:not(.hp) {
      width: 100%; padding: 13px 15px; border: 1px solid var(--line); border-radius: 12px;
      background: var(--card); color: var(--ink); font: inherit; font-size: 1rem;
      transition: border-color 150ms ease, box-shadow 150ms ease;
    }
    .auth-form input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent); }
    .code-row { display: flex; gap: 10px; }
    .code-row input { flex: 1; min-width: 0; }
    .auth-form { grid-template-columns: minmax(0,1fr); }
    .auth-form .cf-holder:empty, .auth-form .auth-msg:empty { display: none; }
    .auth-form .auth-msg { overflow-wrap: anywhere; }
    #send-code { padding: 10px 14px; color: var(--accent-dark); background: var(--card); border-color: var(--line); border-radius: 12px; }
    .wrap:has(#gate) { width: 100%; }
    .wrap:has(#gate) h1 { font-size: clamp(1.55rem,4vw,2.4rem); line-height: 1.25; }
    .hp { position: absolute; left: -9999px; top: -9999px; width: 1px; height: 1px; opacity: 0; }
    .button {
      position: relative; overflow: hidden;
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      padding: 14px 22px; border-radius: 999px; border: none; cursor: pointer;
      font: inherit; font-weight: 700; text-decoration: none;
      transition: transform 200ms ease, box-shadow 200ms ease, filter 200ms ease;
    }
    .button:disabled { opacity: 0.55; cursor: not-allowed; }
    .button-primary {
      background: linear-gradient(120deg, #cc6a2d, #e0883f, #8e4317, #cc6a2d);
      background-size: 300% 100%; color: #fff; animation: btn-flow 6s ease infinite;
    }
    .button-primary:not(:disabled):hover { transform: translateY(-2px) scale(1.01); box-shadow: 0 16px 32px color-mix(in srgb, var(--accent) 40%, transparent); filter: brightness(1.03); }
    .button-secondary { background: rgba(255,255,255,0.8); border: 1px solid var(--line); color: var(--ink); white-space: nowrap; }
    .button-secondary:not(:disabled):hover { transform: translateY(-1px); }
    @keyframes btn-flow { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }
    .auth-msg { min-height: 20px; font-size: 0.92rem; line-height: 1.6; color: var(--muted); }
    .auth-msg.error { color: var(--danger); }
    .auth-msg.success { color: #2f6b30; }
    .hint { color: var(--muted); font-size: 0.85rem; line-height: 1.6; margin: 0; }
    .cf-holder { min-height: 0; }
    .entered { text-align: center; }
    .entered .who { color: var(--muted); margin-bottom: 18px; }
    .pay-panel { margin-top: 18px; text-align: left; }
    .pay-toggle {
      width: 100%; padding: 12px 16px; border-radius: 12px; cursor: pointer;
      background: var(--bg); border: 1px dashed var(--accent); color: var(--accent-dark);
      font: inherit; font-weight: 800; transition: background 150ms ease;
    }
    .pay-toggle:hover { background: #ffedda; }
    .pay-body {
      margin-top: 14px; padding: 16px; border: 1px solid var(--line); border-radius: 14px;
      background: #fffdfa; display: grid; gap: 14px;
      animation: pay-in 260ms ease;
    }
    @keyframes pay-in { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
    .pay-tip { margin: 0; color: var(--muted); font-size: 0.92rem; line-height: 1.7; }
    .perks { width: 100%; border-collapse: collapse; font-size: 0.9rem; border: 1px solid var(--line); border-radius: 12px; overflow: hidden; }
    .perks th, .perks td { padding: 9px 10px; text-align: center; border-bottom: 1px solid var(--line); }
    .perks thead th { background: #f7f1e8; color: var(--ink); font-weight: 800; }
    .perks tbody td:first-child, .perks thead th:first-child { text-align: left; color: var(--ink); }
    .perks tbody tr:last-child td { border-bottom: none; }
    .perks .col-vip { background: #fff6ec; }
    .perks thead .col-vip { color: var(--accent-dark); }
    .perks .yes { color: #2f6b30; font-weight: 800; }
    .perks .no { color: #b9aea2; }
    .plans { display: flex; gap: 10px; flex-wrap: wrap; }
    .plan {
      flex: 1 1 96px; border: 1px solid var(--line); border-radius: 12px; padding: 10px 8px;
      text-align: center; cursor: pointer; background: #fff; transition: all 150ms ease;
    }
    .plan:hover { border-color: var(--accent); }
    .plan.active { border-color: var(--accent); background: #fff3e8; box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent); }
    .plan .p-months { font-weight: 800; color: var(--ink); }
    .plan .p-price { color: var(--accent-dark); font-weight: 800; margin-top: 4px; }
    .qr-row { display: flex; gap: 16px; flex-wrap: wrap; justify-content: center; }
    .qr { margin: 0; text-align: center; }
    .qr img { width: 160px; height: 160px; object-fit: contain; border: 1px solid var(--line); border-radius: 12px; background: #fff; padding: 6px; }
    .qr figcaption { margin-top: 6px; color: var(--muted); font-size: 0.85rem; font-weight: 700; }
    .qr-empty { color: var(--muted); font-size: 0.86rem; text-align: center; line-height: 1.7; }
    .pay-note { margin: 0; color: var(--accent-dark); font-size: 0.88rem; font-weight: 700; }
    #pay-remark {
      width: 100%; padding: 12px 14px; border: 1px solid var(--line); border-radius: 12px;
      background: var(--card); color: var(--ink); font: inherit;
    }
    #pay-remark:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent); }
    .pay-msg { min-height: 18px; font-size: 0.9rem; line-height: 1.6; margin: 0; color: var(--muted); }
    .pay-msg.error { color: var(--danger); }
    .pay-msg.success { color: #2f6b30; }
    .member-good { color: #2f6b30; font-weight: 700; }
    .entered .button { width: 100%; max-width: 320px; }
    .topnote {
      margin-top: 18px; padding: 12px 14px; border-radius: 12px;
      background: color-mix(in srgb, var(--accent) 8%, transparent); border: 1px solid color-mix(in srgb, var(--accent) 25%, transparent);
      color: var(--accent-dark); font-size: 0.86rem; line-height: 1.6;
    }
    .ripple { position: absolute; border-radius: 50%; transform: scale(0); background: rgba(255,255,255,0.5); animation: ripple-anim 600ms linear; pointer-events: none; }
    @keyframes ripple-anim { to { transform: scale(4); opacity: 0; } }
    @media (prefers-reduced-motion: reduce) {
      body, .button { transition: none; }
      .button-primary { animation: none; }
      .ripple { display: none; }
    }
    .admin-entry { display: flex; width: fit-content; align-items: center; gap: 7px; margin: 14px auto 0; min-height: 44px; font-weight: 600; font-size: .94rem; color: var(--accent-dark); text-decoration: none; }
    .admin-entry:hover { text-decoration: underline; }
</style>
