<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import { startPage } from "./pets.js";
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

  <main class="wrap interior-page pets-page">
    <section class="panel" id="auth-gate" hidden>
      <h2>请先登录账号</h2>
      <p class="msg">宠物系统需要登录后使用。</p>
      <div class="form-actions">
        <a class="button button-primary" href="/welcome">去登录 / 注册 →</a>
        <a class="button button-secondary" href="/">返回首页</a>
      </div>
    </section>

    <div class="loading" id="checking">正在确认登录状态…</div>

    <div id="pets-main" hidden>
      <section class="hero">
        <div class="eyebrow">Pets</div>
        <h1>电子宠物</h1>
        <p>从六个系列中随机领养一只宠物，给它取名，陪它玩耍和训练。</p>
      </section>

      <section class="panel">
        <h2>领养一只（随机系列）</h2>
        <div class="form-actions">
          <span class="field"><input type="text" id="adopt-name" maxlength="20" placeholder="给它起个名字"></span>
          <button type="button" class="button button-primary" id="adopt-btn">🎲 随机领养</button>
          <span class="msg" id="adopt-msg"></span>
        </div>
        <p class="msg" style="margin-top:8px;">系列按稀有度随机：普通最常见，稀有较少，史诗（机械臂）最难抽到。</p>
        <div class="form-actions" style="margin-top:12px;border-top:1px solid var(--line);padding-top:14px;">
          <button type="button" class="button button-secondary" id="checkin-btn">📅 每日签到</button>
          <span class="msg" id="checkin-msg">每天签到，给你的每只宠物 +30 经验。</span>
        </div>
      </section>

      <h2 class="sub-heading">我的宠物</h2>
      <div id="pets" class="pet-grid"></div>

      <h2 class="sub-heading sub-heading-gap">宠物图鉴</h2>
      <div class="dex" id="dex"></div>
    </div>
  </main>
  <SiteFooter />
</template>

<style>
.pets-page {
  max-width: var(--narrow-max, 980px);
  margin: 0 auto;
  padding-top: clamp(32px, 5vw, 50px);
  padding-bottom: clamp(56px, 7vw, 88px);
}

.pets-page .hero { margin-bottom: 24px; }
.pets-page .eyebrow {
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--accent-dark);
  font-size: 0.76rem;
  font-weight: 700;
  margin-bottom: 10px;
}
.pets-page .hero h1 { margin: 0 0 8px; font-size: clamp(2rem, 4vw, 2.75rem); line-height: 1.12; }
.pets-page .hero p { margin: 0; max-width: var(--prose-max, 66ch); color: var(--muted); line-height: 1.8; }

.pets-page .sub-heading { font-size: 1.2rem; margin: 8px 2px 14px; color: var(--ink); }
.pets-page .sub-heading-gap { margin-top: 32px; }

.pets-page .panel {
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: var(--radius-xl, 24px);
  box-shadow: var(--glass-highlight), var(--shadow);
  padding: clamp(20px, 3vw, 26px);
  margin-bottom: 22px;
}
.pets-page .panel h2 { margin: 0 0 14px; font-size: 1.22rem; }

.pets-page .button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: var(--touch-min, 44px);
  padding: 10px 18px;
  border-radius: var(--radius-pill, 999px);
  border: 1px solid transparent;
  cursor: pointer;
  font: inherit;
  font-weight: 700;
  text-decoration: none;
  color: var(--ink);
  transition: transform 160ms var(--ease-apple), box-shadow 160ms var(--ease-apple);
}
.pets-page .button:disabled { opacity: 0.55; cursor: not-allowed; }
.pets-page .button-ghost { background: none; color: var(--muted); padding: 7px 12px; font-size: 0.86rem; min-height: 36px; }
.pets-page .button-ghost:hover { color: var(--accent-dark); background: var(--glass-tint); }
.pets-page .button-danger { color: var(--danger); }

.pets-page .msg { min-height: 18px; font-size: 0.9rem; line-height: 1.6; color: var(--muted); }
.pets-page .msg.error { color: var(--danger); }
.pets-page .msg.success { color: var(--success); }
.pets-page .form-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.pets-page .field input {
  min-height: var(--touch-min, 44px);
  padding: 10px 14px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--card);
  color: var(--ink);
  font: inherit;
  font-size: 1rem;
}
.pets-page .field input:focus { outline: none; border-color: var(--accent); box-shadow: var(--focus-ring); }

.pets-page .pet-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 224px), 1fr)); gap: 16px; }
.pets-page .pet-card {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg, 20px);
  box-shadow: var(--glass-highlight), var(--shadow-sm);
  padding: 20px 18px;
  text-align: center;
}
.pets-page .pet-stage { position: relative; width: 110px; margin: 0 auto 6px; }
.pets-page .pet-art { width: 110px; height: 110px; margin: 0 auto; cursor: pointer; }
.pets-page .pet-art:active { transform: scale(0.96); }
.pets-page .pet-art.bounce { animation: pet-bounce 520ms ease; }
@keyframes pet-bounce { 0%,100%{transform:none} 28%{transform:translateY(-12px) scale(1.07)} 52%{transform:translateY(0) scale(0.96)} 74%{transform:translateY(-5px)} }
.pets-page .pet-bubble {
  position: absolute;
  left: 50%;
  bottom: 100%;
  transform: translate(-50%, -2px) scale(0.9);
  margin-bottom: 6px;
  background: var(--ink);
  color: #fff;
  font-size: 0.82rem;
  padding: 6px 11px;
  border-radius: 12px;
  white-space: nowrap;
  opacity: 0;
  transition: opacity 200ms var(--ease-apple), transform 200ms var(--ease-apple);
  pointer-events: none;
  z-index: 3;
}
.pets-page .pet-bubble.show { opacity: 1; transform: translate(-50%, 0) scale(1); }
.pets-page .pet-bubble::after { content: ""; position: absolute; top: 100%; left: 50%; transform: translateX(-50%); border: 6px solid transparent; border-top-color: var(--ink); }
.pets-page .pet-art.happy { animation: pet-happy 2.2s ease-in-out infinite; }
.pets-page .pet-art.sad { animation: pet-sad 2.6s ease-in-out infinite; }
.pets-page .pet-art.shake { animation: pet-shake 500ms ease; }
@keyframes pet-happy { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
@keyframes pet-sad { 0%,100%{transform:translateY(0) rotate(-2.5deg)} 50%{transform:translateY(3px) rotate(2.5deg)} }
@keyframes pet-shake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-4px)} 40%{transform:translateX(4px)} 60%{transform:translateX(-3px)} 80%{transform:translateX(3px)} }
.pets-page .tear { position: absolute; top: 52px; width: 7px; height: 9px; background: #7fc4ff; border-radius: 0 60% 60% 60%; transform: rotate(45deg); opacity: 0; pointer-events: none; z-index: 2; }
.pets-page .pet-stage.crying .tear1 { left: 40px; animation: tear-fall 1.4s ease-in infinite; }
.pets-page .pet-stage.crying .tear2 { right: 40px; animation: tear-fall 1.4s ease-in infinite 0.7s; }
@keyframes tear-fall { 0%{opacity:0;transform:translateY(0) rotate(45deg)} 20%{opacity:1} 100%{opacity:0;transform:translateY(34px) rotate(45deg)} }
.pets-page .heart { position: absolute; top: 40px; color: #e8506e; font-size: 14px; opacity: 0; pointer-events: none; z-index: 2; }
.pets-page .pet-stage.loving .heart1 { left: 30px; animation: heart-float 1.8s ease-in-out infinite; }
.pets-page .pet-stage.loving .heart2 { right: 30px; animation: heart-float 1.8s ease-in-out infinite 0.9s; }
@keyframes heart-float { 0%{opacity:0;transform:translateY(6px) scale(0.7)} 25%{opacity:1} 100%{opacity:0;transform:translateY(-26px) scale(1.1)} }
@media (prefers-reduced-motion: reduce) {
  .pets-page .pet-art.bounce,
  .pets-page .pet-art.happy,
  .pets-page .pet-art.sad,
  .pets-page .pet-art.shake { animation: none; }
  .pets-page .pet-stage.crying .tear1,
  .pets-page .pet-stage.crying .tear2,
  .pets-page .pet-stage.loving .heart1,
  .pets-page .pet-stage.loving .heart2 { animation: none; opacity: 0.9; }
  .pets-page .pet-bubble { transition: none; }
}
.pets-page .pet-name { font-weight: 800; font-size: 1.1rem; }
.pets-page .pet-sp { color: var(--muted); font-size: 0.85rem; margin-top: 2px; }
.pets-page .pet-lv { color: var(--accent-dark); font-weight: 700; font-size: 0.9rem; font-variant-numeric: tabular-nums; margin-top: 8px; }
.pets-page .exp-bar { height: 8px; background: color-mix(in srgb, var(--ink) 10%, transparent); border-radius: var(--radius-pill, 999px); overflow: hidden; margin: 6px 0 12px; }
.pets-page .exp-fill { height: 100%; background: var(--accent); border-radius: var(--radius-pill, 999px); transition: width 300ms var(--ease-apple); }
.pets-page .pet-mood { font-size: 0.85rem; color: var(--muted); margin-bottom: 12px; }
.pets-page .pet-actions { display: flex; gap: 6px; justify-content: center; flex-wrap: wrap; }
.pets-page .pet-actions .button { min-height: 36px; padding: 6px 12px; font-size: 0.86rem; }
.pets-page .pet-foot { display: flex; gap: 8px; justify-content: center; margin-top: 8px; }

.pets-page .dex { display: grid; grid-template-columns: repeat(auto-fill, minmax(164px, 1fr)); gap: 14px; }
.pets-page .dex-card { border: 1px solid var(--line); border-radius: var(--radius-lg, 20px); padding: 16px 14px; text-align: center; background: var(--card); box-shadow: var(--shadow-sm); }
.pets-page .dex-art { width: 84px; height: 84px; margin: 0 auto 6px; }
.pets-page .dex-card .t { font-weight: 800; }
.pets-page .dex-card .d { color: var(--muted); font-size: 0.82rem; line-height: 1.6; margin-top: 4px; }
.pets-page .rarity { display: inline-block; padding: 2px 9px; border: 1px solid; border-radius: var(--radius-pill, 999px); font-size: 0.72rem; font-weight: 800; }

.pets-page .pop { font-size: 0.82rem; color: var(--success); font-weight: 800; }
.pets-page .empty,
.pets-page .error,
.pets-page .loading { background: var(--paper); border: 1px dashed var(--line-strong); border-radius: var(--radius-lg, 20px); padding: 28px; color: var(--muted); text-align: center; line-height: 1.8; }
.pets-page .error { color: var(--danger); }
.pets-page [hidden] { display: none !important; }
</style>
