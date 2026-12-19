<script setup>
const year = new Date().getFullYear();
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer-inner">
      <p class="site-footer-tag">Heisd.Stark 的个人站点，记录机器人与人工智能方面的项目与学习。</p>
      <nav class="site-footer-nav" aria-label="页脚">
        <a href="/">首页</a>
        <a href="/projects">项目</a>
        <a href="/contact">联系</a>
      </nav>
      <p class="site-footer-year">© {{ year }}</p>
    </div>
  </footer>
</template>

<style>
.site-footer {
  flex: none;
  border-top: 1px solid var(--line, #e5dbcf);
  background: var(--header-bg, #f7f3ec);
  color: var(--muted, #6b625b);
  font-family: var(--font-body);
  font-size: 0.92rem;
}
.site-footer-inner {
  max-width: 1160px;
  margin: 0 auto;
  padding: 18px clamp(24px, 7vw, 80px) max(20px, env(safe-area-inset-bottom));
  display: flex;
  flex-wrap: wrap;
  gap: 8px 22px;
  align-items: center;
  justify-content: space-between;
}
.site-footer-tag,
.site-footer-year {
  margin: 0;
  line-height: 1.6;
}
.site-footer-nav {
  display: flex;
  gap: 16px;
}
.site-footer a {
  color: var(--accent-dark, #8e4317);
  font-weight: 700;
  text-decoration: none;
}
.site-footer a:hover { text-decoration: underline; }
.site-footer a:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 3px;
}
@media (max-width: 760px) {
  .site-footer-inner { justify-content: center; text-align: center; padding-bottom: calc(72px + env(safe-area-inset-bottom)); }
  .site-footer-tag { width: 100%; text-wrap: balance; }
}
</style>
