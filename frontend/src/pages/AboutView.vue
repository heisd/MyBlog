<script setup>
import SiteHeader from "../components/SiteHeader.vue";
import SiteFooter from "../components/SiteFooter.vue";
</script>

<template>
  <SiteHeader />
  <main class="about-page">
    <div class="section-head">
      <div class="section-kicker">About</div>
      <h1>AI、代码与学习一起向前。</h1>
      <p class="section-desc">我喜欢把 AI 当成副手，也喜欢把想法快速做成能运行的东西。我的兴趣交叉在机器人、嵌入式、计算机视觉，以及把复杂事情一步一步做通的过程里。</p>
    </div>
    <div class="two-col">
      <div class="panel">
        <p>作为一名在中国学习机器人方向的学生，我更偏好实用工具、结构化思考和直接迭代。相比只谈概念，我更在意一个系统能不能真正跑起来、有没有可维护性、有没有足够清晰的工程边界。</p>
        <p>这个博客的定位不是单纯展示结果，而是记录“我如何把一个想法做成一个可运行项目”。因此你会在这里看到项目笔记、技术拆解，以及一些与学习方法相关的反思。</p>
      </div>
      <div class="panel">
        <h2>我关注的方向</h2>
        <ul class="focus-list">
          <li>机器人控制与 ROS / Micro-ROS</li>
          <li>计算机视觉与智能交互</li>
          <li>嵌入式系统与软硬件协同</li>
          <li>AI 辅助开发与个人效率系统</li>
        </ul>
      </div>
    </div>
    <div class="about-more">
      <a class="button button-primary" href="/projects">浏览项目</a>
      <a class="button button-secondary" href="/contact">联系我</a>
    </div>
  </main>
  <SiteFooter />
</template>

<style scoped>
.about-page {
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

.section-head {
  display: grid;
  gap: 12px;
  margin-bottom: clamp(28px, 4vw, 40px);
}

.section-kicker {
  color: var(--accent-dark);
  text-transform: uppercase;
  letter-spacing: 0.18em;
  font-size: 0.76rem;
  font-weight: 700;
}

h1 {
  margin: 0;
  font-size: clamp(2.1rem, 4.4vw, 3.2rem);
  line-height: 1.14;
}

.section-desc {
  margin: 0;
  color: var(--muted);
  line-height: 1.85;
  max-width: var(--prose-max, 66ch);
  font-size: 1.04rem;
}

.two-col {
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
  gap: 20px;
  align-items: stretch;
}

.panel {
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: var(--radius-xl, 24px);
  box-shadow: var(--glass-highlight), var(--shadow);
  padding: clamp(24px, 3vw, 32px);
}

.panel > p:first-child { margin-top: 0; }
.panel > p:last-child { margin-bottom: 0; }

.panel p {
  color: var(--muted);
  line-height: 1.88;
}

.panel h2 {
  margin: 0 0 14px;
  font-size: 1.24rem;
}

.focus-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
}

.focus-list li {
  padding: 13px 0;
  border-top: 1px solid var(--line);
  color: var(--ink);
  font-weight: 500;
  line-height: 1.6;
}

.focus-list li:first-child { border-top: none; padding-top: 0; }
.focus-list li:last-child { padding-bottom: 0; }

.about-more {
  margin-top: 32px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: var(--touch-min, 44px);
  padding: 12px 24px;
  border-radius: var(--radius-pill, 999px);
  text-decoration: none;
  font-weight: 700;
  transition: transform 180ms var(--ease-apple), box-shadow 180ms var(--ease-apple), background-color 180ms var(--ease-apple);
}

.button:focus-visible {
  outline: 2.5px solid color-mix(in srgb, var(--accent) 65%, transparent);
  outline-offset: 3px;
}

@media (max-width: 820px) {
  .two-col { grid-template-columns: minmax(0, 1fr); }
}
</style>
