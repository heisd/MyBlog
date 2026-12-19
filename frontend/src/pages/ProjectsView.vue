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

  <main class="wrap interior-page">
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
:root {
      --bg: #f4efe7;
      --paper: rgba(255, 253, 247, 0.92);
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
      max-width: 1120px;
      margin: 0 auto;
      padding: 40px 24px 70px;
    }
    .hero { margin-bottom: 22px; }
    .eyebrow {
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: var(--accent-dark);
      font-size: 12px;
      font-weight: 700;
      margin-bottom: 14px;
    }
    .hero h1 {
      margin: 0 0 14px;
      font-size: clamp(2rem, 4vw, 2.6rem);
      line-height: 1.05;
    }
    .hero p {
      margin: 0;
      max-width: 64ch;
      color: var(--muted);
      line-height: 1.85;
      font-size: 1.04rem;
    }

    .toolbar {
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: 14px;
      margin-bottom: 26px;
    }
    .search-row {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .search {
      position: relative;
      flex: 1 1 auto;
      max-width: none;
      min-width: 0;
    }
    .search .icon {
      position: absolute;
      left: 15px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--muted);
      display: flex;
    }
    .search input {
      width: 100%;
      padding: 12px 16px 12px 42px;
      border: 1px solid var(--line);
      border-radius: 999px;
      background: var(--card);
      font: inherit;
      color: var(--ink);
      transition: border-color 150ms ease, box-shadow 150ms ease;
    }
    .search input:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 14%, transparent);
    }
    .filters { display: flex; gap: 10px; flex-wrap: wrap; }
    .filters[hidden] { display: none !important; }
    .chip {
      border: 1px solid var(--line);
      background: var(--paper);
      color: var(--muted);
      border-radius: 999px;
      padding: 8px 16px;
      font: inherit;
      font-weight: 700;
      font-size: 0.92rem;
      cursor: pointer;
      transition: transform 150ms ease, border-color 150ms ease, color 150ms ease, background-color 150ms ease;
    }
    .chip:hover { border-color: var(--accent); color: var(--accent-dark); transform: translateY(-1px); }
    .chip.active:hover { color: #fff; border-color: var(--accent-btn); }
    .chip.active {
      background: var(--accent-btn);
      color: #fff;
      border-color: var(--accent-btn);
    }
    .chip.more { border-style: dashed; }
    .filters-more { margin-top: -4px; }
    .sort-chip { flex: none; }
    .chip-n {
      margin-left: 6px;
      font-size: 0.78rem;
      opacity: 0.7;
    }

    .list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(330px, 100%), 1fr));
      gap: 24px;
      align-items: stretch;
    }
    .card {
      margin: 0;
      display: flex;
      flex-direction: column;
      width: 100%;
      background: var(--card);
      border: 1px solid var(--line);
      border-radius: 22px;
      overflow: hidden;
      box-shadow: var(--shadow);
      transition: transform 220ms ease, box-shadow 220ms ease;
      animation: card-in 600ms ease backwards;
      animation-delay: calc(var(--i, 0) * 60ms);
    }
    .list.no-anim .card { animation: none; }
    @keyframes card-in {
      from { opacity: 0; transform: translateY(18px); }
      to { opacity: 1; transform: none; }
    }
    .card:hover {
      transform: translateY(-5px);
      box-shadow: 0 30px 60px rgba(68, 48, 30, 0.16);
    }
    .cover {
      position: relative;
      aspect-ratio: 16 / 10;
      background: linear-gradient(135deg, #f0ddc8, #e7cdb2 60%, #d9b896);
    }
    .cover-ph {
      position: absolute;
      inset: 0;
      display: none;
      align-items: center;
      justify-content: center;
      color: rgba(142, 67, 23, 0.45);
      font-size: 2.6rem;
      font-weight: 800;
    }
    .cover.cover-empty .cover-ph,
    .cover.cover-fallback .cover-ph { display: flex; }
    .cover img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
    }
    .cover img.broken { display: none; }
    .summary strong { color: var(--ink); font-weight: 700; }
    .summary code {
      font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
      font-size: 0.9em;
    }
    .pin-badge {
      position: absolute;
      top: 12px;
      left: 12px;
      z-index: 1;
      background: var(--accent-btn);
      color: #fff;
      font-size: 0.78rem;
      font-weight: 800;
      padding: 5px 12px;
      border-radius: 999px;
      box-shadow: 0 6px 16px color-mix(in srgb, var(--accent) 40%, transparent);
    }
    .content { display: flex; flex-direction: column; flex: 1; padding: 22px 24px 24px; }
    .meta {
      font-size: 0.85rem;
      color: var(--muted);
      letter-spacing: 0.04em;
      margin-bottom: 8px;
    }
    .title {
      margin: 0 0 10px;
      font-size: 1.4rem;
      line-height: 1.3;
    }
    .summary {
      margin: 0 0 16px;
      color: var(--muted);
      line-height: 1.8;
      display: -webkit-box;
      -webkit-line-clamp: 5;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .tags {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 16px;
    }
    .tag {
      display: inline-flex;
      align-items: center;
      padding: 5px 12px;
      border-radius: 999px;
      background: color-mix(in srgb, var(--accent) 14%, transparent);
      color: var(--accent-dark);
      font-size: 0.82rem;
      font-weight: 700;
    }
    .tag-soft {
      background: rgba(107, 98, 91, 0.12);
      color: var(--muted);
    }
    .link {
      color: var(--accent-dark);
      font-weight: 700;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: color 150ms ease, gap 150ms ease;
    }
    .link:hover { color: var(--accent-dark); text-decoration: underline; gap: 12px; }
    .card-actions {
      margin-top: auto;
      display: flex;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
    }
    .repo-mini {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: var(--muted);
      text-decoration: none;
      font-size: 0.86rem;
      font-weight: 700;
      transition: color 150ms ease;
    }
    .repo-mini svg { width: 15px; height: 15px; }
    .repo-mini:hover { color: var(--ink); }
    .repo-mini.locked { color: var(--accent-dark); }
    .repo-mini.locked:hover { color: var(--accent-dark); text-decoration: underline; }
    .empty, .error {
      background: var(--paper);
      border: 1px dashed var(--line);
      border-radius: 20px;
      padding: 30px;
      color: var(--muted);
      line-height: 1.8;
      text-align: center;
    }
    @media (prefers-reduced-motion: reduce) {
      .card, .link, .chip { transition: none; animation: none; }
      .card:hover, .link:hover, .chip:hover { transform: none; gap: 6px; }
    }
    @media (max-width: 600px) {
      .filters { gap: 6px; }
      .chip { padding: 8px 11px; }
      .search-row { gap: 8px; }
      .list { gap: 16px; }
      .content { padding: 18px; }
    }
</style>
