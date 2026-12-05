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
        <ul>
          <li>机器人控制与 ROS / Micro-ROS</li>
          <li>计算机视觉与智能交互</li>
          <li>嵌入式系统与软硬件协同</li>
          <li>AI 辅助开发与个人效率系统</li>
        </ul>
      </div>
    </div>
    <p class="about-more"><a class="button button-primary" href="/projects">浏览项目</a></p>
  </main>
  <SiteFooter />
</template>

<style>
:root {
  --bg: #f4efe7;
  --paper: rgba(255, 253, 247, 0.9);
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
.about-page {
  flex: 1;
  width: min(1160px, calc(100% - 48px));
  margin: 0 auto;
  padding: 56px 0 72px;
}
.section-head { display: grid; gap: 12px; margin-bottom: 28px; }
.section-kicker {
  color: var(--accent-dark);
  text-transform: uppercase;
  letter-spacing: 0.16em;
  font-size: 12px;
  font-weight: 700;
}
h1 {
  margin: 0;
  font-size: clamp(2rem, 4vw, 3.2rem);
  line-height: 1.12;
  text-wrap: balance;
}
.section-desc { margin: 0; color: var(--muted); line-height: 1.85; max-width: 68ch; }
.two-col {
  display: grid;
  grid-template-columns: 1fr 0.95fr;
  gap: 24px;
  align-items: start;
}
.panel {
  background: var(--paper);
  border: 1px solid rgba(229, 219, 207, 0.96);
  border-radius: 26px;
  box-shadow: var(--shadow);
  padding: 26px;
}
.panel p, .panel li { color: var(--muted); line-height: 1.85; }
.panel h2 { margin: 0 0 12px; font-size: 1.25rem; text-wrap: balance; }
.about-more { margin: 28px 0 0; }
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 14px 22px;
  border-radius: 999px;
  text-decoration: none;
  font-weight: 700;
}
.button-primary { background: #9a4516; color: #fff; }
.button:focus-visible {
  outline: 3px solid rgba(204, 106, 45, 0.45);
  outline-offset: 3px;
}
@media (max-width: 800px) {
  .two-col { grid-template-columns: 1fr; }
  .about-page { width: min(1160px, calc(100% - 32px)); padding-top: 36px; }
}
</style>
