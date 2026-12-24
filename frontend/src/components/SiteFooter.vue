<script setup>
const year = new Date().getFullYear();
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer-inner">
      <div class="site-footer-brand">
        <span class="site-footer-name">Heisd.Stark</span>
        <p class="site-footer-tag">记录机器人控制、计算机视觉与人工智能方向的实践与思考。</p>
      </div>
      <div class="site-footer-end">
        <nav class="site-footer-nav" aria-label="页脚">
          <a href="/">首页</a>
          <a href="/projects">项目</a>
          <a href="/about">关于</a>
          <a href="/contact">联系</a>
        </nav>
        <p class="site-footer-year">© {{ year }} Heisd.Stark</p>
      </div>
    </div>
  </footer>
</template>

<style>
.site-footer {
  flex: none;
  margin-top: auto;
  border-top: 1px solid var(--line);
  background: var(--glass-bg);
  backdrop-filter: blur(16px) saturate(160%);
  -webkit-backdrop-filter: blur(16px) saturate(160%);
  color: var(--muted);
  font-family: var(--font-body);
  font-size: 0.88rem;
}

.site-footer-inner {
  max-width: var(--page-max, 1120px);
  margin: 0 auto;
  padding:
    28px
    max(var(--gutter, 24px), env(safe-area-inset-right))
    max(28px, calc(env(safe-area-inset-bottom) + 16px))
    max(var(--gutter, 24px), env(safe-area-inset-left));
  display: flex;
  flex-wrap: wrap;
  gap: 16px 32px;
  align-items: center;
  justify-content: space-between;
}

.site-footer-brand {
  display: grid;
  gap: 4px;
}

.site-footer-name {
  font-family: var(--font-heading);
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--ink);
}

.site-footer-tag,
.site-footer-year {
  margin: 0;
  line-height: 1.6;
}

.site-footer-end {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 24px;
}

.site-footer-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.site-footer a {
  display: inline-flex;
  align-items: center;
  min-height: 36px;
  padding: 4px 10px;
  border-radius: var(--radius-pill, 999px);
  color: var(--ink);
  font-weight: 600;
  text-decoration: none;
  transition: background-color 160ms var(--ease-apple), color 160ms var(--ease-apple);
}

.site-footer a:hover {
  background: var(--glass-tint);
  color: var(--accent-dark);
}

.site-footer a:focus-visible {
  outline: 2.5px solid color-mix(in srgb, var(--accent) 65%, transparent);
  outline-offset: 2px;
}

.site-footer-year {
  font-size: 0.84rem;
  font-variant-numeric: tabular-nums;
  opacity: 0.82;
}

@media (max-width: 760px) {
  .site-footer-inner {
    flex-direction: column;
    align-items: flex-start;
    padding-bottom: calc(76px + env(safe-area-inset-bottom));
    gap: 14px;
  }
  .site-footer-end {
    width: 100%;
    justify-content: space-between;
    padding-top: 12px;
    border-top: 1px solid var(--line);
  }
  .site-footer a {
    min-height: var(--touch-min, 44px);
    padding: 8px 10px;
  }
}
</style>
