<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import { startPage } from "./project-detail.js";
import SiteHeader from "../components/SiteHeader.vue";
import SiteFooter from "../components/SiteFooter.vue";

let stop = () => {};
onMounted(() => {
  stop = startPage() || (() => {});
});
onBeforeUnmount(() => stop());
</script>

<template>
  <div class="progress-bar" id="progress-bar"></div>
  <aside class="toc-panel" id="toc-panel" aria-label="目录"></aside>
  <div class="toc-backdrop" id="toc-backdrop"></div>

  <div class="cv-overlay" id="cv-overlay">
    <div class="cv">
      <div class="cv-head">
        <b id="cv-title">源码浏览</b>
        <span class="cv-note">只读 · 不支持下载 / clone</span>
        <button class="cv-close" id="cv-close" type="button" aria-label="关闭">×</button>
      </div>
      <div class="cv-main">
        <div class="cv-side">
          <input id="cv-filter" type="text" placeholder="筛选文件…" autocomplete="off">
          <div class="cv-files" id="cv-files"></div>
        </div>
        <div class="cv-content">
          <div class="cv-pathbar">
            <div class="cv-path" id="cv-path">← 从左侧选择一个文件查看</div>
            <div class="cv-modes" id="cv-modes" role="group" aria-label="查看方式" hidden>
              <button type="button" class="cv-mode active" id="cv-mode-rich" data-cv-mode="rich" aria-pressed="true">阅读</button>
              <button type="button" class="cv-mode" id="cv-mode-source" data-cv-mode="source" aria-pressed="false">源码</button>
            </div>
          </div>
          <pre class="cv-code" id="cv-code"></pre>
          <article class="cv-read content" id="cv-read" hidden></article>
          <iframe class="cv-preview" id="cv-preview" hidden title="HTML 预览" sandbox="allow-scripts allow-forms allow-popups allow-modals" referrerpolicy="no-referrer"></iframe>
        </div>
      </div>
    </div>
  </div>

  <SiteHeader />

  <main class="wrap interior-page project-detail-page">
    <nav class="project-tools" aria-label="项目导航">
      <a class="back" href="/projects">← 返回项目列表</a>
      <button class="toc-fab" id="toc-fab" type="button" aria-label="打开目录" aria-controls="toc-panel" aria-expanded="false">☰ 目录</button>
    </nav>
    <div id="project-root" class="state">正在加载项目...</div>
  </main>
  <SiteFooter />
</template>

<style>
.project-detail-page {
  max-width: var(--reading-max, 880px);
  margin: 0 auto;
  padding-top: clamp(20px, 3vw, 32px);
  padding-bottom: clamp(56px, 7vw, 84px);
}

.project-detail-page .project-tools {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.project-detail-page .back {
  display: inline-flex;
  align-items: center;
  min-height: var(--touch-min, 44px);
  padding: 6px 14px;
  border-radius: var(--radius-pill, 999px);
  color: var(--accent-dark);
  background: var(--glass-bg);
  border: 1px solid var(--line);
  font-weight: 700;
  font-size: 0.92rem;
  text-decoration: none;
  transition: transform 160ms var(--ease-apple), background-color 160ms var(--ease-apple);
}

.project-detail-page .back:hover {
  background: var(--card);
  transform: translateX(-3px);
}

.project-detail-page .back:focus-visible {
  outline: 2.5px solid color-mix(in srgb, var(--accent) 65%, transparent);
  outline-offset: 2px;
}

.project-detail-page .content h1,
.project-detail-page .content h2,
.project-detail-page .content h3 {
  scroll-margin-top: calc(var(--site-header-h, 72px) + 20px);
}

.project-detail-page .cover {
  width: 100%;
  height: min(44vw, 420px);
  object-fit: cover;
  border-radius: var(--radius-xl, 24px);
  border: 1px solid var(--line);
  box-shadow: var(--shadow);
  margin-bottom: 24px;
}

.project-detail-page article {
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: var(--radius-xl, 24px);
  padding: clamp(24px, 4.5vw, 44px);
  box-shadow: var(--glass-highlight), var(--shadow);
}

.project-detail-page .meta {
  color: var(--muted);
  font-size: 0.88rem;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.03em;
  margin-bottom: 12px;
}

.project-detail-page h1 {
  margin: 0 0 16px;
  font-size: clamp(1.9rem, 4.6vw, 3rem);
  line-height: 1.14;
}

.project-detail-page .tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 22px;
}

.project-detail-page .tag {
  display: inline-flex;
  align-items: center;
  padding: 5px 13px;
  border-radius: var(--radius-pill, 999px);
  background: var(--glass-tint);
  color: var(--accent-dark);
  font-size: 0.84rem;
  font-weight: 700;
  text-decoration: none;
  transition: background-color 150ms var(--ease-apple), transform 150ms var(--ease-apple);
}

.project-detail-page .tag:hover {
  background: var(--glass-tint-hover);
  transform: translateY(-1px);
}

.project-detail-page .summary {
  font-size: 1.06rem;
  line-height: 1.85;
  color: var(--muted);
  border-left: 3px solid var(--accent);
  padding: 2px 0 2px 18px;
  margin: 0 0 28px;
}

.project-detail-page .x2-detail article {
  --inset: clamp(20px, 4vw, 38px);
  padding: var(--inset);
}

.project-detail-page .x2-heading {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.08fr);
  margin: calc(-1 * var(--inset)) calc(-1 * var(--inset)) 28px;
  border-radius: calc(var(--radius-xl, 24px) - 1px) calc(var(--radius-xl, 24px) - 1px) 0 0;
  overflow: hidden;
  border-bottom: 1px solid var(--line);
  background: var(--card);
}

.project-detail-page .x2-heading > div:first-child {
  padding: var(--inset);
  align-self: center;
}

.project-detail-page .x2-heading h1 {
  font-size: clamp(1.95rem, 4vw, 2.75rem);
  line-height: 1.24;
}

.project-detail-page .x2-heading h1 span {
  display: block;
  margin-top: 0.3em;
  font-size: 0.58em;
}

.project-detail-page .x2-heading .tags { gap: 6px; margin: 18px 0 0; }
.project-detail-page .x2-heading .tag { padding: 4px 10px; font-size: 0.82rem; }
.project-detail-page .x2-detail .summary { font-size: 1rem; text-wrap: balance; overflow-wrap: anywhere; }

@media (max-width: 720px) {
  .project-detail-page .x2-heading { grid-template-columns: minmax(0, 1fr); margin-bottom: 22px; }
  .project-detail-page .x2-heading .x2-diagram { padding: 22px 3%; }
  .project-detail-page .x2-heading .tags { margin-top: 14px; }
  .project-detail-page .x2-detail .summary { padding-left: 12px; margin-bottom: 20px; text-wrap: pretty; }
}

.project-detail-page .repo-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: var(--touch-min, 44px);
  padding: 10px 18px;
  border-radius: var(--radius-pill, 999px);
  background: var(--ink);
  color: #fff;
  text-decoration: none;
  font-weight: 700;
  font-size: 0.94rem;
  margin-bottom: 28px;
  transition: transform 160ms var(--ease-apple), box-shadow 160ms var(--ease-apple), opacity 160ms ease;
}

.project-detail-page .repo-link:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow);
}

.project-detail-page .repo-link svg { width: 17px; height: 17px; }

.project-detail-page .repo-locked {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 11px 16px;
  border-radius: var(--radius-md, 14px);
  background: color-mix(in srgb, var(--ink) 4%, transparent);
  border: 1px dashed var(--line-strong);
  color: var(--muted);
  font-size: 0.94rem;
  margin-bottom: 28px;
}

.project-detail-page .repo-locked strong { color: var(--accent-dark); }

.project-detail-page .repo-cta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 6px 15px;
  border-radius: var(--radius-pill, 999px);
  text-decoration: none;
  font-weight: 700;
  font-size: 0.88rem;
  background: var(--accent-btn);
  color: #fff;
  transition: transform 160ms var(--ease-apple), background-color 160ms var(--ease-apple);
}

.project-detail-page .repo-cta:hover {
  background: var(--accent-dark);
  transform: translateY(-1px);
}

/* macOS-inspired Translucent Source Code Viewer Sheet */
.cv-overlay {
  position: fixed;
  inset: 0;
  z-index: 60;
  background: rgba(15, 23, 42, 0.42);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: none;
  align-items: center;
  justify-content: center;
  padding: max(16px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
}

.cv-overlay.open { display: flex; }

.cv {
  width: min(1040px, 100%);
  height: min(84dvh, 780px);
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: var(--radius-xl, 24px);
  box-shadow: var(--glass-highlight), 0 32px 72px -12px rgba(15, 23, 42, 0.35);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.cv-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  border-bottom: 1px solid var(--line);
  background: var(--glass-bg);
}

.cv-head b { color: var(--ink); font-size: 0.98rem; }
.cv-note { color: var(--muted); font-size: 0.82rem; }

.cv-close {
  margin-left: auto;
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  border: none;
  background: color-mix(in srgb, var(--ink) 7%, transparent);
  font-size: 20px;
  line-height: 1;
  color: var(--ink);
  cursor: pointer;
  transition: background-color 150ms var(--ease-apple);
}

.cv-close:hover { background: color-mix(in srgb, var(--ink) 14%, transparent); }

.cv-main { flex: 1; display: grid; grid-template-columns: 272px minmax(0, 1fr); min-height: 0; }

.cv-side {
  border-right: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: color-mix(in srgb, var(--bg) 60%, var(--card));
}

.cv-side input {
  margin: 12px;
  min-height: 38px;
  padding: 8px 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  font: inherit;
  font-size: 0.9rem;
  background: var(--card);
  color: var(--ink);
}

.cv-side input:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: var(--focus-ring);
}

.cv-files { flex: 1; overflow-y: auto; padding: 6px 8px 12px; }

.cv-row {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  text-align: left;
  border: none;
  background: none;
  border-radius: 8px;
  cursor: pointer;
  user-select: none;
  padding: 6px 10px;
  font-family: var(--mono);
  font-size: 0.82rem;
  color: var(--ink);
}

.cv-row:hover { background: var(--glass-tint); }
.cv-twisty { flex: none; width: 12px; text-align: center; font-size: 0.58rem; color: var(--muted); transition: transform 150ms var(--ease-apple); }
.cv-dir.open > .cv-twisty { transform: rotate(90deg); }
.cv-icon { flex: none; font-size: 0.9rem; line-height: 1; }
.cv-name { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cv-dir > .cv-name { font-weight: 600; }
.cv-file.active { background: var(--glass-tint-hover); color: var(--accent-dark); }
.cv-file.active .cv-name { font-weight: 700; }
.cv-children { display: none; }
.cv-children.open { display: block; }
.cv-empty { color: var(--muted); padding: 12px 14px; font-size: 0.85rem; }

.cv-content { display: flex; flex-direction: column; min-height: 0; min-width: 0; }
.cv-pathbar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  min-width: 0;
  border-bottom: 1px solid var(--line);
  background: var(--card);
}
.cv-path { flex: 1; min-width: 0; padding: 10px 16px; color: var(--muted); font-family: var(--mono); font-size: 0.82rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cv-modes {
  display: flex;
  flex: none;
  margin: 0 12px 0 auto;
  padding: 3px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--ink) 6%, transparent);
}
.cv-modes[hidden] { display: none !important; }
.cv-mode {
  border: none;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  font-family: var(--font-body);
  font-size: 0.78rem;
  font-weight: 700;
  padding: 5px 12px;
  border-radius: 8px;
}
.cv-mode:hover { color: var(--ink); }
.cv-mode.active { background: var(--card); color: var(--accent-dark); box-shadow: var(--shadow-sm); }
.cv-mode:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }

.cv-code, .cv-read, .cv-preview { flex: 1; min-height: 0; }
.cv-code[hidden], .cv-read[hidden], .cv-preview[hidden] { display: none !important; }
.cv-code { margin: 0; overflow: auto; padding: 18px; background: #1e1d1b; color: #f4f0e8; font-family: var(--mono); font-size: 0.86rem; line-height: 1.65; white-space: pre; }
.cv-read { overflow: auto; margin: 0; padding: 24px 28px 36px; background: var(--card); }
.cv-read h1 { font-size: 1.7rem; line-height: 1.25; margin: 0 0 14px; }
.cv-read h2 { font-size: 1.35rem; }
.cv-read h3 { font-size: 1.15rem; }
.cv-preview { width: 100%; border: 0; background: #fff; }
.cv-loading { color: var(--muted); padding: 16px; font-size: 0.9rem; }

@media (max-width: 720px) {
  .cv-main { grid-template-columns: 1fr; grid-template-rows: 38% 62%; }
  .cv-side { border-right: none; border-bottom: 1px solid var(--line); }
  .cv-path { flex: 1 1 100%; padding-bottom: 2px; }
  .cv-modes { margin: 0 12px 8px auto; }
}

.project-detail-page .video-panel {
  margin-bottom: 28px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg, 20px);
  padding: 20px;
}

.project-detail-page .video-panel h2 { margin: 0 0 14px; font-size: 1.2rem; }
.project-detail-page .video-frame,
.project-detail-page .video-player {
  width: 100%;
  border: none;
  border-radius: var(--radius-md, 14px);
  overflow: hidden;
  background: #000;
  aspect-ratio: 16 / 9;
}

.project-detail-page .content,
.cv-read.content {
  line-height: 1.92;
  color: var(--ink);
  font-size: 1.04rem;
}

.project-detail-page .content h1,
.project-detail-page .content h2,
.project-detail-page .content h3,
.project-detail-page .content h4 {
  line-height: 1.3;
  margin: 32px 0 12px;
}

.project-detail-page .content h2 { font-size: 1.48rem; }
.project-detail-page .content h3 { font-size: 1.22rem; }
.project-detail-page .content p { margin: 0 0 16px; }
.project-detail-page .content a { color: var(--accent-dark); }
.project-detail-page .content img {
  max-width: 100%;
  height: auto;
  border-radius: var(--radius-md, 14px);
  border: 1px solid var(--line);
  margin: 14px 0;
}
.project-detail-page .content ul,
.project-detail-page .content ol { padding-left: 22px; line-height: 1.85; }
.project-detail-page .content blockquote {
  margin: 18px 0;
  padding: 10px 18px;
  border-left: 3px solid var(--accent);
  background: var(--glass-tint);
  border-radius: 0 12px 12px 0;
  color: var(--muted);
}
.project-detail-page .content pre {
  background: #1e1d1b;
  color: #f4f0e8;
  padding: 18px;
  border-radius: var(--radius-md, 14px);
  overflow: auto;
  font-family: var(--mono);
  font-size: 0.9rem;
  line-height: 1.65;
}
.project-detail-page .content code {
  background: var(--glass-tint);
  padding: 2px 6px;
  border-radius: 6px;
  font-family: var(--mono);
  font-size: 0.9em;
}
.project-detail-page .content pre code { background: none; padding: 0; }
.project-detail-page .content table { border-collapse: collapse; width: 100%; margin: 18px 0; font-size: 0.95rem; }
.project-detail-page .content th,
.project-detail-page .content td { border: 1px solid var(--line); padding: 9px 12px; text-align: left; }
.project-detail-page .content ul.task-list { list-style: none; padding-left: 4px; }
.project-detail-page .content .task-list-item { list-style: none; }
.project-detail-page .content .task-list-item input { margin-right: 8px; vertical-align: middle; }
.project-detail-page .content mark { background: #fff3a3; padding: 0 3px; border-radius: 3px; }
.project-detail-page .content sup.footnote-ref a { text-decoration: none; color: var(--accent-dark); }
.project-detail-page .content .footnotes { margin-top: 30px; font-size: 0.9em; color: var(--muted); }
.project-detail-page .content .footnotes hr { border: none; border-top: 1px solid var(--line); margin: 14px 0; }
.project-detail-page .content .footnote-backref { text-decoration: none; }
.project-detail-page .content .math-block { overflow-x: auto; text-align: center; }

.project-detail-page .content nav.toc {
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: var(--radius-md, 14px);
  padding: 16px 20px;
  margin: 0 0 24px;
}
.project-detail-page .content nav.toc strong { color: var(--accent-dark); display: block; margin-bottom: 8px; }
.project-detail-page .content nav.toc ul { list-style: none; padding-left: 0; }
.project-detail-page .content nav.toc a { color: var(--muted); text-decoration: none; }
.project-detail-page .content nav.toc a:hover { color: var(--accent-dark); }

.project-detail-page .state {
  background: var(--paper);
  border: 1px dashed var(--line-strong);
  border-radius: var(--radius-lg, 20px);
  padding: 32px;
  color: var(--muted);
  line-height: 1.8;
  text-align: center;
}

.project-detail-page .pager {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-top: 28px;
}

.project-detail-page .pager-link {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 20px 22px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg, 20px);
  text-decoration: none;
  color: var(--ink);
  box-shadow: var(--glass-highlight), var(--shadow-sm);
  transition: transform 200ms var(--ease-apple), box-shadow 200ms var(--ease-apple), border-color 200ms var(--ease-apple);
}

.project-detail-page .pager-link.next { text-align: right; align-items: flex-end; }
.project-detail-page .pager-link:hover {
  transform: translateY(-3px);
  border-color: var(--line-strong);
  box-shadow: var(--glass-highlight), var(--shadow);
}
.project-detail-page .pager-link .dir {
  color: var(--accent-dark);
  font-weight: 700;
  font-size: 0.86rem;
  transition: transform 200ms var(--ease-apple);
}
.project-detail-page .pager-link.prev:hover .dir { transform: translateX(-4px); }
.project-detail-page .pager-link.next:hover .dir { transform: translateX(4px); }
.project-detail-page .pager-link .ptitle {
  font-size: 1.08rem;
  font-weight: 700;
  line-height: 1.38;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.project-detail-page .pager-empty { display: none; }
.project-detail-page .pager-hint {
  text-align: center;
  color: var(--muted);
  font-size: 0.9rem;
  font-weight: 600;
  margin-top: 14px;
}

.progress-bar {
  position: fixed;
  top: 0;
  left: 0;
  height: 3px;
  width: 0;
  background: var(--accent);
  z-index: 40;
  transition: width 90ms linear;
}

/* Liquid Glass Floating TOC Sidebar (Regular Wide) & Sheet (Compact) */
.toc-panel {
  position: fixed;
  top: calc(var(--site-header-h, 72px) + 20px);
  left: calc(50% + 462px);
  width: min(216px, 50vw - 478px);
  max-height: 72dvh;
  overflow-y: auto;
  padding: 16px 14px;
  background: var(--glass-popover);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg, 20px);
  box-shadow: var(--glass-highlight), var(--shadow);
  display: none;
}

.toc-title {
  font-weight: 700;
  color: var(--accent-dark);
  font-size: 0.74rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  margin-bottom: 10px;
  padding-left: 8px;
}

.toc-link {
  display: block;
  color: var(--muted);
  text-decoration: none;
  font-size: 0.88rem;
  line-height: 1.5;
  padding: 6px 10px;
  border-radius: 10px;
  transition: color 150ms var(--ease-apple), background-color 150ms var(--ease-apple);
}

.toc-link:hover { color: var(--ink); background: var(--glass-tint); }
.toc-link.active {
  color: var(--accent-dark);
  background: var(--glass-tint-hover);
  font-weight: 700;
}
.toc-link.lvl-3 { padding-left: 22px; font-size: 0.83rem; }

.toc-fab {
  display: none;
  align-items: center;
  min-height: var(--touch-min, 44px);
  padding: 8px 16px;
  border-radius: var(--radius-pill, 999px);
  border: 1px solid var(--line);
  background: var(--glass-popover);
  backdrop-filter: blur(12px);
  color: var(--accent-dark);
  font: inherit;
  font-size: 0.9rem;
  font-weight: 700;
  cursor: pointer;
}

.toc-fab:hover { border-color: var(--line-strong); background: var(--card); }

.toc-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.36);
  backdrop-filter: blur(4px);
  z-index: 44;
  opacity: 0;
  pointer-events: none;
  transition: opacity 240ms var(--ease-apple);
}

.toc-backdrop.open { opacity: 1; pointer-events: auto; }
.toc-close { display: none; }

@media (min-width: 1340px) {
  .toc-panel.show { display: block; }
}

@media (max-width: 1339px) {
  .toc-panel.show {
    display: block;
    position: fixed;
    top: 0;
    right: 0;
    left: auto;
    width: min(84vw, 320px);
    height: 100%;
    max-height: 100%;
    border-radius: var(--radius-xl, 24px) 0 0 var(--radius-xl, 24px);
    padding: calc(56px + env(safe-area-inset-top)) max(18px, env(safe-area-inset-right)) calc(24px + env(safe-area-inset-bottom)) 18px;
    visibility: hidden;
    background: var(--glass-popover);
    transform: translateX(106%);
    transition: transform 280ms var(--ease-apple);
    z-index: 46;
  }
  .toc-panel.show.open { visibility: visible; transform: translateX(0); }
  .toc-fab.show { display: inline-flex; }
  .toc-close {
    display: flex;
    align-items: center;
    justify-content: center;
    position: absolute;
    top: calc(14px + env(safe-area-inset-top));
    right: max(14px, env(safe-area-inset-right));
    width: 34px;
    height: 34px;
    border: none;
    border-radius: 50%;
    background: color-mix(in srgb, var(--ink) 8%, transparent);
    color: var(--ink);
    font-size: 20px;
    line-height: 1;
    cursor: pointer;
  }
}

@media (max-width: 600px) {
  .project-detail-page .pager { grid-template-columns: 1fr; }
  .project-detail-page .pager-link.next { text-align: left; align-items: flex-start; }
}

@media (prefers-reduced-motion: reduce) {
  .project-detail-page .back,
  .project-detail-page .tag,
  .project-detail-page .pager-link,
  .project-detail-page .pager-link .dir,
  .toc-link,
  .progress-bar,
  .toc-backdrop,
  .toc-fab,
  .toc-panel.show,
  .cv-twisty {
    transition: none;
  }
  .project-detail-page .back:hover,
  .project-detail-page .tag:hover,
  .project-detail-page .pager-link:hover,
  .project-detail-page .pager-link.prev:hover .dir,
  .project-detail-page .pager-link.next:hover .dir {
    transform: none;
  }
}
</style>
