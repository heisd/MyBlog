<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import { startPage } from "./not-found.js";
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
  <main>
    <section class="card">
      <div class="eyebrow">404</div>
      <h1>这个页面不存在。</h1>
      <p>地址可能写错了，或者这篇内容已经挪走。可以回到首页，或者直接看公开项目。</p>
      <div class="actions">
        <a class="button button-primary" href="/">回到首页</a>
        <a class="button button-secondary" href="/projects">看项目</a>
        <a class="button button-secondary" href="/contact">联系</a>
      </div>
    </section>
  </main>
  <SiteFooter />
</template>

<style>
:root {
      --bg: #f4efe7;
      --paper: rgba(255, 253, 247, 0.92);
      --ink: #1f1f1f;
      --muted: #6b625b;
      --accent: #cc6a2d;
      --accent-dark: #8e4317;
      --line: #e5dbcf;
      --shadow: 0 22px 50px rgba(68, 48, 30, 0.08);
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      font-family: Georgia, "Times New Roman", serif;
      color: var(--ink);
      background:
        radial-gradient(circle at top left, rgba(204,106,45,0.14), transparent 22%),
        radial-gradient(circle at bottom right, rgba(142,67,23,0.08), transparent 24%),
        linear-gradient(180deg, #f8f4ed 0%, var(--bg) 100%);
    }
    main {
      flex: 1;
      width: min(720px, 100%);
      margin: 0 auto;
      padding: 32px 24px 48px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .card {
      background: var(--paper);
      border: 1px solid rgba(229, 219, 207, 0.96);
      border-radius: 26px;
      box-shadow: var(--shadow);
      padding: 36px 32px;
    }
    .eyebrow {
      letter-spacing: 0.24em;
      text-transform: uppercase;
      color: var(--accent-dark);
      font-size: 12px;
      font-weight: 700;
      margin-bottom: 14px;
    }
    h1 { margin: 0 0 14px; font-size: clamp(2.2rem, 5vw, 3.4rem); line-height: 1.05; }
    p { margin: 0 0 22px; color: var(--muted); line-height: 1.85; }
    .actions { display: flex; gap: 12px; flex-wrap: wrap; }
    .button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 12px 18px;
      border-radius: 999px;
      text-decoration: none;
      font-weight: 700;
    }
    .button-primary { background: #9a4516; color: #fff; }
    .button:focus-visible {
      outline: 3px solid rgba(204, 106, 45, 0.45);
      outline-offset: 3px;
    }
    .button-secondary { background: rgba(255,255,255,0.8); border: 1px solid var(--line); color: var(--ink); }
</style>
