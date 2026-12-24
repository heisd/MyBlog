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
  <main class="not-found-page">
    <section class="card">
      <div class="eyebrow">404</div>
      <h1>这个页面不存在。</h1>
      <p>地址可能写错了，或者这篇内容已经挪走。可以回到首页，或者登录后查看项目。</p>
      <div class="actions">
        <a class="button button-primary" href="/">回到首页</a>
        <a class="button button-secondary" href="/projects">看项目</a>
        <a class="button button-secondary" href="/contact">联系</a>
      </div>
    </section>
  </main>
  <SiteFooter />
</template>

<style scoped>
.not-found-page {
  flex: 1 0 auto;
  width: min(680px, 100%);
  margin: 0 auto;
  padding:
    clamp(36px, 8vh, 64px)
    max(var(--gutter, 24px), env(safe-area-inset-right))
    clamp(48px, 8vh, 72px)
    max(var(--gutter, 24px), env(safe-area-inset-left));
  display: flex;
  align-items: center;
  justify-content: center;
}

.card {
  width: 100%;
  background: var(--glass-popover);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid var(--line);
  border-radius: var(--radius-xl, 24px);
  box-shadow: var(--glass-highlight), var(--shadow);
  padding: clamp(28px, 4.5vw, 40px);
}

.eyebrow {
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--accent-dark);
  font-size: 0.78rem;
  font-weight: 700;
  margin-bottom: 12px;
}

h1 {
  margin: 0 0 12px;
  font-size: clamp(2rem, 4.5vw, 3rem);
  line-height: 1.12;
}

p {
  margin: 0 0 24px;
  color: var(--muted);
  line-height: 1.8;
}

.actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: var(--touch-min, 44px);
  padding: 10px 20px;
  border-radius: var(--radius-pill, 999px);
  text-decoration: none;
  font-weight: 700;
  transition: transform 180ms var(--ease-apple), box-shadow 180ms var(--ease-apple), background-color 180ms var(--ease-apple);
}

.button:focus-visible {
  outline: 2.5px solid color-mix(in srgb, var(--accent) 65%, transparent);
  outline-offset: 3px;
}
</style>
