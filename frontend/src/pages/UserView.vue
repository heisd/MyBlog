<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import { startPage } from "./user.js";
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

  <main class="wrap interior-page user-page">
    <section class="panel" id="auth-gate" hidden>
      <h2>请先登录账号</h2>
      <p class="msg">查看用户主页需要先登录。</p>
      <div class="form-actions">
        <a class="button button-primary" href="/welcome">去登录 / 注册 →</a>
        <a class="button button-secondary" href="/">返回首页</a>
      </div>
    </section>

    <div class="loading" id="checking">正在确认登录状态…</div>

    <div id="profile-main" hidden>
      <section class="panel" id="profile-hero-panel"></section>
      <h2 class="sec-title" id="posts-title">TA 发布的文章</h2>
      <div id="posts"></div>
    </div>
  </main>
  <SiteFooter />
</template>

<style>
.user-page {
  max-width: var(--narrow-max, 980px);
  margin: 0 auto;
  padding-top: clamp(32px, 5vw, 50px);
  padding-bottom: clamp(56px, 7vw, 84px);
}

.user-page .panel {
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: var(--radius-xl, 24px);
  box-shadow: var(--glass-highlight), var(--shadow);
  padding: clamp(22px, 3vw, 28px);
  margin-bottom: 24px;
}

.user-page .button {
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

.user-page .msg { min-height: 18px; font-size: 0.92rem; line-height: 1.6; color: var(--muted); }
.user-page .form-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }

.user-page #profile-hero-panel {
  background: linear-gradient(130deg, var(--card) 55%, color-mix(in srgb, var(--accent) 7%, var(--card)));
}

.user-page .profile-hero { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; }
.user-page .profile-hero > div { min-width: 0; }
.user-page .avatar-lg {
  width: 92px;
  height: 92px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid var(--line);
  background: var(--bg);
  flex: none;
  box-shadow: 0 0 0 3px var(--card), 0 0 0 4px var(--line);
}
.user-page .pname { font-size: 1.7rem; font-weight: 800; color: var(--ink); margin: 0; line-height: 1.15; }
.user-page .pmeta { color: var(--muted); font-size: 0.9rem; margin: 6px 0 0; }
.user-page .pbio { margin: 12px 0 0; color: var(--ink); line-height: 1.8; white-space: pre-wrap; word-break: break-word; }

.user-page .stat-row {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  max-width: 520px;
  gap: 8px;
  margin: 14px 0 0;
}

.user-page .stat {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  min-width: 0;
  padding: 12px 4px;
  overflow-wrap: anywhere;
  background: var(--glass-tint);
  border: 1px solid var(--line);
  border-radius: var(--radius-md, 14px);
  transition: border-color 160ms var(--ease-apple), background-color 160ms var(--ease-apple);
}

.user-page a.stat { text-decoration: none; }
.user-page a.stat:hover { border-color: var(--accent); background: var(--glass-tint-hover); }
.user-page a.stat span::after { content: " ↗"; }
.user-page .stat b { font-size: 1.25rem; font-variant-numeric: tabular-nums; color: var(--accent-dark); line-height: 1; }
.user-page .stat span { font-size: 0.78rem; color: var(--muted); margin-top: 5px; }

.user-page .sec-title { font-size: 1.2rem; margin: 6px 2px 14px; color: var(--ink); }

.user-page .post-card {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg, 20px);
  box-shadow: var(--glass-highlight), var(--shadow-sm);
  padding: 20px 22px;
  margin-bottom: 14px;
  cursor: pointer;
  transition: transform 180ms var(--ease-apple), box-shadow 180ms var(--ease-apple), border-color 180ms var(--ease-apple);
}

.user-page .post-card:hover {
  transform: translateY(-2px);
  border-color: var(--line-strong);
  box-shadow: var(--glass-highlight), var(--shadow);
}

.user-page .post-card h3 { margin: 0 0 8px; font-size: 1.2rem; line-height: 1.32; }
.user-page .post-meta { font-size: 0.84rem; color: var(--muted); display: flex; gap: 12px; flex-wrap: wrap; align-items: center; margin-bottom: 10px; }
.user-page .post-excerpt { margin: 0; color: var(--muted); line-height: 1.75; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.user-page .badge { display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px; border-radius: var(--radius-pill, 999px); background: var(--glass-tint); color: var(--accent-dark); font-size: 0.78rem; font-weight: 700; }

.user-page .empty,
.user-page .error,
.user-page .loading {
  background: var(--paper);
  border: 1px dashed var(--line-strong);
  border-radius: var(--radius-lg, 20px);
  padding: 30px;
  color: var(--muted);
  line-height: 1.8;
  text-align: center;
}

.user-page .error { color: var(--danger); border-color: color-mix(in srgb, var(--danger) 40%, transparent); }
.user-page [hidden] { display: none !important; }

@media (max-width: 640px) {
  .user-page .profile-hero { justify-content: center; text-align: center; }
  .user-page .profile-hero > div > div { justify-content: center; }
  .user-page .profile-hero .stat-row { margin-inline: auto; gap: 4px; }
  .user-page .stat b { font-size: 1rem; }
  .user-page #profile-hero-panel { padding: 20px 14px; }
}
</style>
