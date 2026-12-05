<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import { startPage } from "./pets.js";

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
        <p>共有 6 个系列：ST、ESP、Linux、Arm、传感器、机械臂。领养时<strong>随机分配</strong>一个系列——你负责起名字，并通过喂食、玩耍、训练把它养大。</p>
      </section>

      <section class="panel">
        <h2>领养一只（随机系列）</h2>
        <div class="form-actions">
          <span class="field"><input type="text" id="adopt-name" maxlength="20" placeholder="给它起个名字"></span>
          <button type="button" class="button button-primary" id="adopt-btn">🎲 随机领养</button>
          <span class="msg" id="adopt-msg"></span>
        </div>
        <p class="msg" style="margin-top:8px;">系列按稀有度随机：普通最常见，稀有较少，史诗（机械臂）最难抽到。</p>
        <div class="form-actions" style="margin-top:10px;border-top:1px dashed var(--line);padding-top:14px;">
          <button type="button" class="button button-secondary" id="checkin-btn">📅 每日签到</button>
          <span class="msg" id="checkin-msg">每天签到，给你的每只宠物 +30 经验。</span>
        </div>
      </section>

      <h2 style="font-size:1.2rem;margin:6px 2px 14px;color:var(--accent-dark);">我的宠物</h2>
      <div id="pets" class="pet-grid"></div>

      <h2 style="font-size:1.2rem;margin:28px 2px 14px;color:var(--accent-dark);">宠物图鉴</h2>
      <div class="dex" id="dex"></div>
    </div>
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
    .wrap { max-width: 1000px; margin: 0 auto; padding: 36px 24px 90px; }
    .hero { background: var(--paper); border: 1px solid rgba(229,219,207,0.96); border-radius: 26px; padding: 30px 36px; margin-bottom: 22px; box-shadow: var(--shadow); }
    .eyebrow { letter-spacing: 0.22em; text-transform: uppercase; color: var(--accent-dark); font-size: 12px; font-weight: 700; margin-bottom: 12px; }
    .hero h1 { margin: 0 0 8px; font-size: clamp(2rem,4vw,2.8rem); }
    .hero p { margin: 0; max-width: 60ch; color: var(--muted); line-height: 1.8; }
    .panel { background: var(--card); border: 1px solid rgba(229,219,207,0.96); border-radius: 20px; box-shadow: var(--shadow); padding: 22px 24px; margin-bottom: 20px; }
    .panel h2 { margin: 0 0 14px; font-size: 1.25rem; }
    .button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 11px 18px; border-radius: 999px; border: none; cursor: pointer; font: inherit; font-weight: 700; text-decoration: none; color: var(--ink); transition: transform 160ms ease; }
    .button:disabled { opacity: 0.55; cursor: not-allowed; }
    .button-primary { background: linear-gradient(120deg,#cc6a2d,#e0883f,#8e4317,#cc6a2d); background-size: 300% 100%; color: #fff; }
    .button-secondary { background: rgba(255,255,255,0.85); border: 1px solid var(--line); }
    .button-ghost { background: none; color: var(--muted); padding: 7px 12px; font-size: 0.86rem; }
    .button-ghost:hover { color: var(--accent-dark); }
    .button-danger { color: var(--danger); }
    .button:hover:not(:disabled) { transform: translateY(-1px); }
    .msg { min-height: 18px; font-size: 0.9rem; line-height: 1.6; color: var(--muted); }
    .msg.error { color: var(--danger); } .msg.success { color: #2f6b30; }
    .form-actions { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
    .field input { padding: 11px 14px; border: 1px solid var(--line); border-radius: 12px; background: #fffefb; font: inherit; font-size: 1rem; }
    .field input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px rgba(204,106,45,0.14); }

    .pet-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; }
    .pet-card { background: var(--card); border: 1px solid rgba(229,219,207,0.96); border-radius: 18px; box-shadow: var(--shadow); padding: 18px; text-align: center; }
    .pet-stage { position: relative; width: 110px; margin: 0 auto 6px; }
    .pet-art { width: 110px; height: 110px; margin: 0 auto; cursor: pointer; }
    .pet-art:active { transform: scale(0.96); }
    .pet-art.bounce { animation: pet-bounce 520ms ease; }
    @keyframes pet-bounce { 0%,100%{transform:none} 28%{transform:translateY(-12px) scale(1.07)} 52%{transform:translateY(0) scale(0.96)} 74%{transform:translateY(-5px)} }
    .pet-bubble { position: absolute; left: 50%; bottom: 100%; transform: translate(-50%, -2px) scale(0.9); margin-bottom: 6px;
      background: #15161a; color: #fff; font-size: 0.82rem; padding: 6px 11px; border-radius: 12px; white-space: nowrap;
      opacity: 0; transition: opacity 200ms ease, transform 200ms ease; pointer-events: none; z-index: 3; }
    .pet-bubble.show { opacity: 1; transform: translate(-50%, 0) scale(1); }
    .pet-bubble::after { content: ""; position: absolute; top: 100%; left: 50%; transform: translateX(-50%); border: 6px solid transparent; border-top-color: #15161a; }
    /* 心情好：轻快上下笑；心情很差：低头摇晃哭；肚子饿点击：左右抖（咕咕叫）。 */
    .pet-art.happy { animation: pet-happy 2.2s ease-in-out infinite; }
    .pet-art.sad { animation: pet-sad 2.6s ease-in-out infinite; }
    .pet-art.shake { animation: pet-shake 500ms ease; }
    @keyframes pet-happy { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
    @keyframes pet-sad { 0%,100%{transform:translateY(0) rotate(-2.5deg)} 50%{transform:translateY(3px) rotate(2.5deg)} }
    @keyframes pet-shake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-4px)} 40%{transform:translateX(4px)} 60%{transform:translateX(-3px)} 80%{transform:translateX(3px)} }
    .tear { position: absolute; top: 52px; width: 7px; height: 9px; background: #7fc4ff; border-radius: 0 60% 60% 60%; transform: rotate(45deg); opacity: 0; pointer-events: none; z-index: 2; }
    .pet-stage.crying .tear1 { left: 40px; animation: tear-fall 1.4s ease-in infinite; }
    .pet-stage.crying .tear2 { right: 40px; animation: tear-fall 1.4s ease-in infinite 0.7s; }
    @keyframes tear-fall { 0%{opacity:0;transform:translateY(0) rotate(45deg)} 20%{opacity:1} 100%{opacity:0;transform:translateY(34px) rotate(45deg)} }
    .heart { position: absolute; top: 40px; color: #e8506e; font-size: 14px; opacity: 0; pointer-events: none; z-index: 2; }
    .pet-stage.loving .heart1 { left: 30px; animation: heart-float 1.8s ease-in-out infinite; }
    .pet-stage.loving .heart2 { right: 30px; animation: heart-float 1.8s ease-in-out infinite 0.9s; }
    @keyframes heart-float { 0%{opacity:0;transform:translateY(6px) scale(0.7)} 25%{opacity:1} 100%{opacity:0;transform:translateY(-26px) scale(1.1)} }
    @media (prefers-reduced-motion: reduce) {
      .pet-art.bounce, .pet-art.happy, .pet-art.sad, .pet-art.shake { animation: none; }
      .pet-stage.crying .tear1, .pet-stage.crying .tear2 { animation: none; opacity: 0.9; }
      .pet-stage.loving .heart1, .pet-stage.loving .heart2 { animation: none; opacity: 0.9; }
      .pet-bubble { transition: none; }
    }
    .pet-name { font-weight: 800; font-size: 1.1rem; }
    .pet-sp { color: var(--muted); font-size: 0.85rem; margin-top: 2px; }
    .pet-lv { color: var(--accent-dark); font-weight: 700; font-size: 0.9rem; margin-top: 8px; }
    .exp-bar { height: 8px; background: rgba(107,98,91,0.15); border-radius: 999px; overflow: hidden; margin: 6px 0 12px; }
    .exp-fill { height: 100%; background: linear-gradient(90deg,#cc6a2d,#e0883f); border-radius: 999px; transition: width 300ms ease; }
    .pet-mood { font-size: 0.85rem; color: var(--muted); margin-bottom: 12px; }
    .pet-actions { display: flex; gap: 6px; justify-content: center; flex-wrap: wrap; }
    .pet-actions .button { padding: 8px 12px; font-size: 0.88rem; }
    .pet-foot { display: flex; gap: 8px; justify-content: center; margin-top: 8px; }

    .dex { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 14px; }
    .dex-card { border: 1px solid var(--line); border-radius: 16px; padding: 14px; text-align: center; background: #fffefb; }
    .dex-art { width: 84px; height: 84px; margin: 0 auto 6px; }
    .dex-card .t { font-weight: 800; }
    .dex-card .d { color: var(--muted); font-size: 0.82rem; line-height: 1.6; margin-top: 4px; }
    .rarity { display: inline-block; padding: 1px 8px; border: 1px solid; border-radius: 999px; font-size: 0.72rem; font-weight: 800; }

    .pop { font-size: 0.82rem; color: #2f6b30; font-weight: 800; }
    .empty, .error, .loading { background: var(--paper); border: 1px dashed var(--line); border-radius: 16px; padding: 26px; color: var(--muted); text-align: center; line-height: 1.8; }
    .error { color: var(--danger); }
    [hidden] { display: none !important; }
</style>
