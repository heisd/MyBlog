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

  <main class="wrap">
    <nav class="project-tools" aria-label="项目导航">
      <a class="back" href="/projects">← 返回项目列表</a>
      <button class="toc-fab" id="toc-fab" type="button" aria-label="打开目录" aria-controls="toc-panel" aria-expanded="false">☰ 目录</button>
    </nav>
    <div id="project-root" class="state">正在加载项目...</div>
  </main>
  <SiteFooter />
</template>

<style>
:root {
      --bg: #f4efe7;
      --paper: rgba(255, 253, 247, 0.94);
      --card: #fffdf8;
      --ink: #1f1f1f;
      --muted: #6b625b;
      --accent: #cc6a2d;
      --accent-dark: #8e4317;
      --line: #e5dbcf;
      --shadow: 0 22px 50px rgba(68, 48, 30, 0.08);
    }
    * { box-sizing: border-box; }
    html { scroll-padding-top: calc(var(--site-header-h, 72px) + 12px); }
    body {
      margin: 0;
      font-family: var(--font-body);
      color: var(--ink);
      background:
        radial-gradient(circle at top left, color-mix(in srgb, var(--accent) 14%, transparent), transparent 22%),
        radial-gradient(circle at bottom right, rgba(142,67,23,0.08), transparent 24%),
        linear-gradient(180deg, #f8f4ed 0%, var(--bg) 100%);
      min-height: 100vh;
    }
    .wrap {
      max-width: 900px;
      margin: 0 auto;
      padding: 20px 24px 70px;
    }
    .project-tools { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
    .back {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      color: var(--accent-dark);
      font-weight: 700;
      text-decoration: none;
      transition: transform 160ms ease;
    }
    .back:hover { color: var(--accent-dark); transform: translateX(-4px); }
    .back:focus-visible {
      outline: 3px solid color-mix(in srgb, var(--accent) 45%, transparent);
      outline-offset: 3px;
    }
    .content h1,
    .content h2,
    .content h3 {
      scroll-margin-top: calc(var(--site-header-h, 72px) + 18px);
    }
    .cover {
      width: 100%;
      height: min(46vw, 420px);
      object-fit: cover;
      border-radius: 26px;
      border: 1px solid var(--line);
      box-shadow: var(--shadow);
      margin-bottom: 28px;
    }
    article {
      background: var(--paper);
      border: 1px solid var(--line);
      border-radius: 26px;
      padding: 40px;
      box-shadow: var(--shadow);
    }
    .meta {
      color: var(--muted);
      font-size: 0.9rem;
      letter-spacing: 0.04em;
      margin-bottom: 12px;
    }
    h1 {
      margin: 0 0 16px;
      font-size: clamp(2rem, 5vw, 3.2rem);
      line-height: 1.08;
    }
    .tags {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 22px;
    }
    .tag {
      display: inline-flex;
      align-items: center;
      padding: 6px 14px;
      border-radius: 999px;
      background: color-mix(in srgb, var(--accent) 14%, transparent);
      color: var(--accent-dark);
      font-size: 0.86rem;
      font-weight: 700;
      text-decoration: none;
      transition: background-color 150ms ease, transform 150ms ease;
    }
    .tag:hover { background: color-mix(in srgb, var(--accent) 24%, transparent); transform: translateY(-1px); }
    .summary {
      font-size: 1.1rem;
      line-height: 1.85;
      color: var(--muted);
      border-left: 4px solid var(--accent);
      padding-left: 18px;
      margin-bottom: 28px;
    }
    .x2-detail article { --inset: clamp(20px, 4vw, 36px); padding: var(--inset); }
    .x2-heading {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.08fr);
      margin: calc(-1 * var(--inset)) calc(-1 * var(--inset)) 28px;
      border-radius: 25px 25px 0 0;
      overflow: hidden;
      border-bottom: 1px solid var(--line);
      background: var(--card);
    }
    .x2-heading > div:first-child { padding: var(--inset); align-self: center; }
    .x2-heading h1 { font-size: clamp(2rem, 4.2vw, 2.85rem); line-height: 1.25; }
    .x2-heading h1 span { display: block; margin-top: .3em; font-size: .58em; }
    .x2-heading .tags { gap: 6px; margin: 20px 0 0; }
    .x2-heading .tag { padding: 5px 10px; font-size: .82rem; }
    .x2-detail .summary { font-size: 1rem; text-wrap: balance; overflow-wrap: anywhere; }
    @media (max-width: 720px) {
      .wrap { padding: 12px 14px 70px; }
      .x2-heading { grid-template-columns: minmax(0, 1fr); margin-bottom: 22px; }
      .x2-heading .x2-diagram { padding: 22px 3%; }
      .x2-heading .tags { margin-top: 14px; }
      .x2-detail .summary { padding-left: 12px; margin-bottom: 20px; text-wrap: pretty; }
    }
    .repo-link {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 11px 18px;
      border-radius: 12px;
      background: #1f2328;
      color: #fff;
      text-decoration: none;
      font-weight: 700;
      font-size: 0.96rem;
      margin-bottom: 30px;
      transition: transform 160ms ease, box-shadow 160ms ease, background-color 160ms ease;
    }
    .repo-link:hover {
      transform: translateY(-2px);
      background: #000;
      box-shadow: 0 12px 26px rgba(0, 0, 0, 0.25);
    }
    .repo-link svg { width: 18px; height: 18px; }
    .repo-locked {
      display: inline-block;
      padding: 11px 16px;
      border-radius: 12px;
      background: rgba(107, 98, 91, 0.1);
      border: 1px dashed var(--line);
      color: var(--muted);
      font-size: 0.96rem;
      margin-bottom: 30px;
    }
    .repo-locked strong { color: var(--accent-dark); }
    .repo-cta {
      display: inline-flex; align-items: center; gap: 6px; margin-left: 10px;
      padding: 8px 16px; border-radius: 999px; text-decoration: none; font-weight: 700; font-size: 0.92rem;
      background: linear-gradient(135deg, #cc6a2d, #8e4317); color: #fff;
      box-shadow: 0 8px 20px rgba(204,106,45,.36); transition: transform 160ms ease, box-shadow 160ms ease;
    }
    .repo-cta:hover { transform: translateY(-2px) scale(1.02); box-shadow: 0 12px 26px rgba(204,106,45,.46); }
    .cv-overlay {
      position: fixed; inset: 0; z-index: 60;
      background: rgba(15, 23, 42, 0.5);
      display: none; align-items: center; justify-content: center; padding: 20px;
    }
    .cv-overlay.open { display: flex; }
    .cv {
      width: min(1000px, 96vw); height: min(82vh, 760px);
      background: #fffdf8; border: 1px solid var(--line); border-radius: 18px;
      box-shadow: 0 30px 60px rgba(15, 23, 42, 0.35);
      display: flex; flex-direction: column; overflow: hidden;
    }
    .cv-head { display: flex; align-items: center; gap: 12px; padding: 14px 18px; border-bottom: 1px solid var(--line); background: rgba(204,106,45,.06); }
    .cv-head b { color: var(--accent-dark); }
    .cv-note { color: var(--muted); font-size: .82rem; }
    .cv-close { margin-left: auto; border: none; background: none; font-size: 24px; line-height: 1; color: var(--muted); cursor: pointer; }
    .cv-main { flex: 1; display: grid; grid-template-columns: 280px 1fr; min-height: 0; }
    .cv-side { border-right: 1px solid var(--line); display: flex; flex-direction: column; min-height: 0; background: #f8f4ed; }
    .cv-side input { margin: 12px; padding: 9px 12px; border: 1px solid var(--line); border-radius: 10px; font: inherit; background: var(--card); }
    .cv-side input:focus { outline: none; border-color: var(--accent); }
    .cv-files { flex: 1; overflow-y: auto; padding: 8px; }
    .cv-row {
      display: flex; align-items: center; gap: 6px; width: 100%; text-align: left;
      border: none; background: none; border-radius: 8px; cursor: pointer; user-select: none;
      padding: 5px 10px; font-family: "SFMono-Regular", Consolas, monospace;
      font-size: .82rem; color: var(--ink);
    }
    .cv-row:hover { background: rgba(204,106,45,.08); }
    .cv-twisty { flex: none; width: 12px; text-align: center; font-size: .58rem; color: var(--muted); transition: transform .15s ease; }
    .cv-dir.open > .cv-twisty { transform: rotate(90deg); }
    .cv-icon { flex: none; font-size: .9rem; line-height: 1; }
    .cv-name { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .cv-dir > .cv-name { font-weight: 600; }
    .cv-file.active { background: rgba(204,106,45,.16); color: var(--accent-dark); }
    .cv-file.active .cv-name { font-weight: 700; }
    .cv-children { display: none; }
    .cv-children.open { display: block; }
    .cv-empty { color: var(--muted); padding: 12px 14px; font-size: .85rem; }
    .cv-content { display: flex; flex-direction: column; min-height: 0; min-width: 0; }
    .cv-pathbar {
      display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
      min-width: 0;
      border-bottom: 1px solid var(--line); background: #fffdf8;
    }
    .cv-path { flex: 1; min-width: 0; padding: 10px 16px; color: var(--muted); font-family: "SFMono-Regular", Consolas, monospace; font-size: .82rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .cv-modes {
      display: flex; flex: none; margin: 0 10px 0 auto; padding: 2px;
      border: 1px solid var(--line); border-radius: 999px; background: var(--card);
    }
    .cv-modes[hidden] { display: none !important; }
    .cv-mode {
      border: none; background: transparent; color: var(--muted); cursor: pointer;
      font-family: var(--font-body); font-size: .78rem; font-weight: 700;
      letter-spacing: .02em; padding: 4px 12px; border-radius: 999px;
    }
    .cv-mode:hover { color: var(--accent-dark); }
    .cv-mode.active { background: rgba(204,106,45,.16); color: var(--accent-dark); }
    .cv-mode:focus-visible { outline: 2px solid rgba(204,106,45,.55); outline-offset: 1px; }
    .cv-code, .cv-read, .cv-preview { flex: 1; min-height: 0; }
    .cv-code[hidden], .cv-read[hidden], .cv-preview[hidden] { display: none !important; }
    .cv-code { margin: 0; overflow: auto; padding: 16px; background: #2b2722; color: #f4efe7; font-family: "SFMono-Regular", Consolas, monospace; font-size: .86rem; line-height: 1.6; white-space: pre; }
    .cv-read { overflow: auto; margin: 0; padding: 22px 26px 36px; background: #fffdf8; }
    .cv-read h1 { font-size: 1.7rem; line-height: 1.25; margin: 0 0 14px; }
    .cv-read h2 { font-size: 1.35rem; }
    .cv-read h3 { font-size: 1.15rem; }
    .cv-preview { width: 100%; border: 0; background: #fff; }
    .cv-loading { color: var(--muted); padding: 16px; font-size: .9rem; }
    @media (max-width: 720px) {
      .cv-main { grid-template-columns: 1fr; grid-template-rows: 38% 62%; }
      .cv-side { border-right: none; border-bottom: 1px solid var(--line); }
      .cv-path { flex: 1 1 100%; padding-bottom: 2px; }
      .cv-modes { margin: 0 12px 8px auto; }
    }
    @media (prefers-reduced-motion: reduce) {
      .repo-link { transition: none; }
      .repo-link:hover { transform: none; }
      .cv-twisty { transition: none; }
    }
    .video-panel {
      margin-bottom: 30px;
      background: rgba(255, 255, 255, 0.6);
      border: 1px solid var(--line);
      border-radius: 20px;
      padding: 20px;
    }
    .video-panel h2 { margin: 0 0 14px; font-size: 1.2rem; }
    .video-frame,
    .video-player {
      width: 100%;
      border: none;
      border-radius: 16px;
      overflow: hidden;
      background: #000;
      aspect-ratio: 16 / 9;
    }
    .content {
      line-height: 1.95;
      color: var(--ink);
      font-size: 1.05rem;
    }
    .content h1, .content h2, .content h3, .content h4 {
      line-height: 1.3;
      margin: 30px 0 12px;
      scroll-margin-top: 92px;
    }
    .content h2 { font-size: 1.5rem; }
    .content h3 { font-size: 1.25rem; }
    .content p { margin: 0 0 16px; }
    .content a { color: var(--accent-dark); }
    .content img {
      max-width: 100%;
      height: auto;
      border-radius: 12px;
      border: 1px solid var(--line);
      margin: 12px 0;
    }
    .content ul, .content ol { padding-left: 22px; line-height: 1.85; }
    .content blockquote {
      margin: 16px 0;
      padding: 8px 18px;
      border-left: 4px solid var(--line);
      color: var(--muted);
    }
    .content pre {
      background: #2b2722;
      color: #f4efe7;
      padding: 16px;
      border-radius: 12px;
      overflow: auto;
      font-family: "SFMono-Regular", Consolas, monospace;
      font-size: 0.92rem;
    }
    .content code {
      background: color-mix(in srgb, var(--accent) 10%, transparent);
      padding: 2px 6px;
      border-radius: 6px;
      font-family: "SFMono-Regular", Consolas, monospace;
      font-size: 0.92em;
    }
    .content pre code { background: none; padding: 0; }
    .content table { border-collapse: collapse; width: 100%; margin: 16px 0; }
    .content th, .content td { border: 1px solid var(--line); padding: 8px 12px; text-align: left; }
    /* 特殊语法样式 */
    .content ul.task-list { list-style: none; padding-left: 4px; }
    .content .task-list-item { list-style: none; }
    .content .task-list-item input { margin-right: 8px; vertical-align: middle; }
    .content mark { background: #fff3a3; padding: 0 3px; border-radius: 3px; }
    .content sup.footnote-ref a { text-decoration: none; color: var(--accent-dark); }
    .content .footnotes { margin-top: 30px; font-size: 0.9em; color: var(--muted); }
    .content .footnotes hr { border: none; border-top: 1px solid var(--line); margin: 14px 0; }
    .content .footnote-backref { text-decoration: none; }
    .content .math-block { overflow-x: auto; text-align: center; }
    .content nav.toc {
      background: rgba(255, 255, 255, 0.6);
      border: 1px solid var(--line);
      border-radius: 14px;
      padding: 16px 20px;
      margin: 0 0 24px;
    }
    .content nav.toc strong { color: var(--accent-dark); display: block; margin-bottom: 8px; }
    .content nav.toc ul { list-style: none; padding-left: 0; }
    .content nav.toc a { color: var(--muted); text-decoration: none; }
    .content nav.toc a:hover { color: var(--accent-dark); }
    .state {
      background: var(--paper);
      border: 1px dashed var(--line);
      border-radius: 20px;
      padding: 28px;
      color: var(--muted);
      line-height: 1.8;
      text-align: center;
    }
    body { transition: opacity 400ms ease; }
    body.leaving { opacity: 0; }
    .pager {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 18px;
      margin-top: 28px;
    }
    .pager-link {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 20px 24px;
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 20px;
      text-decoration: none;
      color: var(--ink);
      box-shadow: var(--shadow);
      transition: transform 200ms ease, box-shadow 200ms ease, border-color 200ms ease;
    }
    .pager-link.next { text-align: right; align-items: flex-end; }
    .pager-link:hover {
      transform: translateY(-4px);
      border-color: var(--accent);
      box-shadow: 0 28px 52px rgba(68, 48, 30, 0.16);
    }
    .pager-link .dir {
      color: var(--accent-dark);
      font-weight: 700;
      font-size: 0.88rem;
      letter-spacing: 0.02em;
      transition: transform 200ms ease;
    }
    .pager-link.prev:hover .dir { transform: translateX(-5px); }
    .pager-link.next:hover .dir { transform: translateX(5px); }
    .pager-link .ptitle {
      font-size: 1.12rem;
      font-weight: 700;
      line-height: 1.35;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .pager-empty { display: none; }
    .pager-hint {
      text-align: center;
      color: var(--muted);
      font-size: 0.95rem;
      font-weight: 700;
      margin-top: 14px;
    }
    .progress-bar {
      position: fixed;
      top: 0;
      left: 0;
      height: 4px;
      width: 0;
      background: linear-gradient(90deg, var(--accent-dark), var(--accent));
      box-shadow: 0 0 8px color-mix(in srgb, var(--accent) 50%, transparent);
      z-index: 40;
      transition: width 90ms linear;
    }
    .toc-panel {
      position: fixed;
      top: calc(var(--site-header-h, 72px) + 18px);
      left: calc(50% + 460px);
      width: min(210px, 50vw - 478px);
      max-height: 72vh;
      overflow-y: auto;
      padding: 16px 14px 16px 16px;
      background: var(--paper);
      border: 1px solid var(--line);
      border-radius: 16px;
      box-shadow: var(--shadow);
      display: none;
    }
    .toc-title {
      font-weight: 700;
      color: var(--accent-dark);
      font-size: 0.78rem;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      margin-bottom: 10px;
    }
    .toc-link {
      display: block;
      color: var(--muted);
      text-decoration: none;
      font-size: 0.92rem;
      line-height: 1.5;
      padding: 5px 8px;
      border-radius: 8px;
      border-left: 2px solid transparent;
      transition: color 150ms ease, background-color 150ms ease, border-color 150ms ease;
    }
    .toc-link:hover { color: var(--accent-dark); background: color-mix(in srgb, var(--accent) 8%, transparent); }
    .toc-link.active {
      color: var(--accent-dark);
      background: color-mix(in srgb, var(--accent) 12%, transparent);
      border-left-color: var(--accent);
      font-weight: 700;
    }
    .toc-link.lvl-3 { padding-left: 20px; font-size: 0.86rem; }
    .toc-fab {
      display: none;
      align-items: center;
      padding: 8px 16px;
      border-radius: 999px;
      border: 1px solid var(--line);
      background: var(--card);
      color: var(--accent-dark);
      font: inherit;
      font-weight: 700;
      cursor: pointer;
    }
    .toc-fab:hover { border-color: var(--accent); }
    .toc-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.42);
      z-index: 44;
      opacity: 0;
      pointer-events: none;
      transition: opacity 250ms ease;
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
        border-radius: 18px 0 0 18px;
        padding-top: 54px;
        visibility: hidden;
        background: var(--card);
        transform: translateX(106%);
        transition: transform 280ms ease;
        z-index: 46;
      }
      .toc-panel.show.open { visibility: visible; transform: translateX(0); }
      .toc-fab.show { display: inline-flex; }
      .toc-close {
        display: flex;
        align-items: center;
        justify-content: center;
        position: absolute;
        top: 12px;
        right: 12px;
        width: 32px;
        height: 32px;
        border: none;
        border-radius: 50%;
        background: rgba(17, 24, 39, 0.08);
        color: var(--ink);
        font-size: 20px;
        line-height: 1;
        cursor: pointer;
      }
    }
    @media (max-width: 600px) {
      .pager { grid-template-columns: 1fr; }
      .pager-link.next { text-align: left; align-items: flex-start; }
      .pager-empty { display: none; }
    }
    @media (max-width: 640px) {
      article { padding: 26px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .back, .tag, .pager-link, .pager-link .dir, .toc-link, body { transition: none; }
      .back:hover, .tag:hover, .pager-link:hover { transform: none; }
      .pager-link.prev:hover .dir, .pager-link.next:hover .dir { transform: none; }
      .progress-bar, .toc-backdrop, .toc-fab { transition: none; }
      .toc-panel.show { transition: none; }
    }
</style>
