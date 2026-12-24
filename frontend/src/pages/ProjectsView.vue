<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import { startPage } from "./projects.js";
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

  <main class="wrap interior-page projects-page">
    <section class="hero">
      <div class="eyebrow">Project Archive</div>
      <h1>项目归档</h1>
      <p>探索机器人控制、计算机视觉与 AI 项目。</p>
    </section>

    <div class="toolbar" id="toolbar" style="display:none;">
      <div class="search-row">
        <div class="search">
          <span class="icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </span>
          <input id="search" type="search" aria-label="搜索项目标题或摘要" placeholder="搜索项目…" autocomplete="off">
        </div>
        <button type="button" class="chip sort-chip" id="sort-toggle" title="切换时间排序">最新优先</button>
      </div>
      <div class="filters" id="filters"></div>
      <div class="filters filters-more" id="filters-more" hidden></div>
    </div>

    <section id="projects-list" class="list"></section>
  </main>
  <SiteFooter />
</template>

<style>
.projects-page {
  max-width: var(--page-max, 1120px);
  margin: 0 auto;
  padding-top: clamp(32px, 5vw, 52px);
  padding-bottom: clamp(56px, 7vw, 84px);
}

.projects-page .hero {
  margin-bottom: 24px;
}

.projects-page .eyebrow {
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--accent-dark);
  font-size: 0.76rem;
  font-weight: 700;
  margin-bottom: 10px;
}

.projects-page .hero h1 {
  margin: 0 0 10px;
  font-size: clamp(2rem, 4vw, 2.75rem);
  line-height: 1.12;
}

.projects-page .hero p {
  margin: 0;
  max-width: var(--prose-max, 66ch);
  color: var(--muted);
  line-height: 1.8;
  font-size: 1.02rem;
}

/* Frosted control bar differentiating search & filters from project content */
.projects-page .toolbar {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 12px;
  margin-bottom: 28px;
  padding: 14px;
  background: var(--glass-bg);
  backdrop-filter: blur(18px) saturate(160%);
  -webkit-backdrop-filter: blur(18px) saturate(160%);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg, 20px);
  box-shadow: var(--glass-highlight), var(--shadow-sm);
}

.projects-page .search-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.projects-page .search {
  position: relative;
  flex: 1 1 auto;
  min-width: 0;
}

.projects-page .search .icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--muted);
  display: flex;
  pointer-events: none;
}

.projects-page .search input {
  width: 100%;
  min-height: var(--touch-min, 44px);
  padding: 10px 16px 10px 40px;
  border: 1px solid var(--line);
  border-radius: var(--radius-pill, 999px);
  background: var(--card);
  font: inherit;
  font-size: 0.96rem;
  color: var(--ink);
  transition: border-color 160ms var(--ease-apple), box-shadow 160ms var(--ease-apple);
}

.projects-page .search input:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: var(--focus-ring);
}

.projects-page .filters {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.projects-page .filters[hidden] {
  display: none !important;
}

.projects-page .chip {
  display: inline-flex;
  align-items: center;
  min-height: 38px;
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--muted);
  border-radius: var(--radius-pill, 999px);
  padding: 6px 14px;
  font: inherit;
  font-weight: 650;
  font-size: 0.88rem;
  cursor: pointer;
  transition:
    transform 150ms var(--ease-apple),
    border-color 150ms var(--ease-apple),
    color 150ms var(--ease-apple),
    background-color 150ms var(--ease-apple);
}

.projects-page .chip:hover {
  border-color: var(--line-strong);
  color: var(--ink);
  background: var(--glass-tint);
}

.projects-page .chip.active,
.projects-page .chip.active:hover {
  background: var(--accent-btn);
  color: #fff;
  border-color: var(--accent-btn);
}

.projects-page .chip.more {
  border-style: dashed;
}

.projects-page .filters-more {
  margin-top: -2px;
}

.projects-page .sort-chip {
  flex: none;
  min-height: var(--touch-min, 44px);
}

.projects-page .chip-n {
  margin-left: 6px;
  font-size: 0.78rem;
  font-variant-numeric: tabular-nums;
  opacity: 0.72;
}

.projects-page .list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr));
  gap: 20px;
  align-items: stretch;
}

.projects-page .card {
  margin: 0;
  display: flex;
  flex-direction: column;
  width: 100%;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: var(--radius-xl, 24px);
  overflow: hidden;
  box-shadow: var(--glass-highlight), var(--shadow);
  transition:
    transform 220ms var(--ease-apple),
    box-shadow 220ms var(--ease-apple),
    border-color 200ms var(--ease-apple);
  animation: card-in 480ms var(--ease-apple) backwards;
  animation-delay: calc(min(var(--i, 0), 6) * 45ms);
}

.projects-page .list.no-anim .card {
  animation: none;
}

@keyframes card-in {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: none; }
}

.projects-page .card:hover {
  transform: translateY(-3px);
  border-color: var(--line-strong);
  box-shadow: var(--glass-highlight), var(--shadow-lg);
}

.projects-page .cover {
  position: relative;
  aspect-ratio: 16 / 10;
  background: linear-gradient(140deg, color-mix(in srgb, var(--accent) 16%, var(--bg)), var(--bg));
  border-bottom: 1px solid var(--line);
}

.projects-page .cover-ph {
  position: absolute;
  inset: 0;
  display: none;
  align-items: center;
  justify-content: center;
  color: color-mix(in srgb, var(--accent-dark) 42%, transparent);
  font-size: 2.5rem;
  font-weight: 800;
}

.projects-page .cover.cover-empty .cover-ph,
.projects-page .cover.cover-fallback .cover-ph {
  display: flex;
}

.projects-page .cover img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.projects-page .cover img.broken {
  display: none;
}

.projects-page .summary strong { color: var(--ink); font-weight: 700; }
.projects-page .summary code {
  font-family: var(--mono);
  font-size: 0.9em;
}

.projects-page .pin-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 1;
  background: var(--accent-btn);
  color: #fff;
  font-size: 0.76rem;
  font-weight: 700;
  padding: 5px 11px;
  border-radius: var(--radius-pill, 999px);
  box-shadow: var(--shadow-sm);
}

.projects-page .content {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 20px 22px 22px;
}

.projects-page .meta {
  font-size: 0.84rem;
  font-variant-numeric: tabular-nums;
  color: var(--muted);
  letter-spacing: 0.03em;
  margin-bottom: 8px;
}

.projects-page .title {
  margin: 0 0 10px;
  font-size: 1.32rem;
  line-height: 1.32;
}

.projects-page .summary {
  margin: 0 0 16px;
  color: var(--muted);
  line-height: 1.8;
  font-size: 0.95rem;
  display: -webkit-box;
  -webkit-line-clamp: 5;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.projects-page .tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 16px;
}

.projects-page .tag {
  display: inline-flex;
  align-items: center;
  padding: 4px 11px;
  border-radius: var(--radius-pill, 999px);
  background: var(--glass-tint);
  color: var(--accent-dark);
  font-size: 0.8rem;
  font-weight: 700;
}

.projects-page .tag-soft {
  background: color-mix(in srgb, var(--ink) 7%, transparent);
  color: var(--muted);
}

.projects-page .link {
  color: var(--accent-dark);
  font-weight: 700;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  transition: color 150ms var(--ease-apple), gap 160ms var(--ease-apple);
}

.projects-page .link:hover {
  text-decoration: underline;
  gap: 10px;
}

.projects-page .card-actions {
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid var(--line);
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.projects-page .repo-mini {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--muted);
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 650;
  transition: color 150ms var(--ease-apple);
}

.projects-page .repo-mini svg { width: 15px; height: 15px; }
.projects-page .repo-mini:hover { color: var(--ink); }
.projects-page .repo-mini.locked { color: var(--accent-dark); }
.projects-page .repo-mini.locked:hover { text-decoration: underline; }

.projects-page .empty,
.projects-page .error {
  grid-column: 1 / -1;
  background: var(--paper);
  border: 1px dashed var(--line-strong);
  border-radius: var(--radius-lg, 20px);
  padding: 36px 24px;
  color: var(--muted);
  line-height: 1.8;
  text-align: center;
}

@media (prefers-reduced-motion: reduce) {
  .projects-page .card,
  .projects-page .link,
  .projects-page .chip {
    transition: none;
    animation: none;
  }
  .projects-page .card:hover,
  .projects-page .link:hover,
  .projects-page .chip:hover {
    transform: none;
    gap: 6px;
  }
}

@media (max-width: 600px) {
  .projects-page .toolbar { padding: 12px; }
  .projects-page .filters { gap: 6px; }
  .projects-page .chip { padding: 6px 12px; }
  .projects-page .search-row { gap: 8px; }
  .projects-page .list { gap: 16px; }
  .projects-page .content { padding: 18px; }
}
</style>
