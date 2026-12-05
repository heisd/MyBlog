<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import { startPage } from "./projects.js";

let stop = () => {};
onMounted(() => {
  stop = startPage() || (() => {});
});
onBeforeUnmount(() => stop());
</script>

<template>
  <header class="topbar">
    <div class="topbar-inner">
      <a class="brand" href="/">Heisd.Stark</a>
      <nav class="nav">
        <a href="/">首页</a>
        <a href="/projects">项目归档</a>
        <a href="/forum">论坛</a>
        <a href="/contact">联系我</a>
        <a href="/admin-login">进入后台</a>
      </nav>
    </div>
  </header>

  <main class="wrap">
    <section class="hero">
      <div class="eyebrow">Project Archive</div>
      <h1>项目归档</h1>
      <p>这里整理了我的机器人、视觉与 AI 项目文章。可以用下方的搜索框按关键词查找，或点击分类标签筛选。</p>
    </section>

    <div class="toolbar" id="toolbar" style="display:none;">
      <div class="search">
        <span class="icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </span>
        <input id="search" type="search" placeholder="搜索项目标题或摘要…" autocomplete="off">
      </div>
      <div class="filters" id="filters"></div>
      <button type="button" class="chip" id="sort-toggle" title="切换时间排序">最新优先</button>
    </div>

    <section id="projects-list" class="list"></section>
  </main>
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
    html { scroll-padding-top: 92px; }
    body {
      margin: 0;
      font-family: Georgia, "Times New Roman", serif;
      color: var(--ink);
      background:
        radial-gradient(circle at top left, rgba(204,106,45,0.14), transparent 22%),
        radial-gradient(circle at bottom right, rgba(142,67,23,0.08), transparent 24%),
        linear-gradient(180deg, #f8f4ed 0%, var(--bg) 100%);
      min-height: 100vh;
    }
    .topbar {
      position: sticky;
      top: 0;
      z-index: 20;
      background: #f7f3ec;
      border-bottom: 1px solid rgba(229, 219, 207, 0.9);
    }
    .topbar-inner {
      max-width: 1120px;
      margin: 0 auto;
      padding: 18px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 18px;
      flex-wrap: wrap;
    }
    .brand {
      font-weight: 700;
      color: var(--accent-dark);
      text-decoration: none;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      font-size: 0.95rem;
    }
    .nav { display: flex; gap: 16px; flex-wrap: wrap; }
    .nav a {
      color: var(--muted);
      text-decoration: none;
      font-size: 0.96rem;
      font-weight: 700;
    }
    .nav a:hover { color: var(--accent-dark); }
    .wrap {
      max-width: 1120px;
      margin: 0 auto;
      padding: 40px 24px 70px;
    }
    .hero {
      background: var(--paper);
      border: 1px solid rgba(229, 219, 207, 0.96);
      border-radius: 26px;
      padding: 40px;
      margin-bottom: 26px;
      box-shadow: var(--shadow);
    }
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
      font-size: clamp(2.2rem, 4vw, 3.4rem);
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
      gap: 16px;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      margin-bottom: 26px;
    }
    .search {
      position: relative;
      flex: 1 1 260px;
      max-width: 380px;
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
      background: #fffefb;
      font: inherit;
      color: var(--ink);
      transition: border-color 150ms ease, box-shadow 150ms ease;
    }
    .search input:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(204,106,45,0.14);
    }
    .filters { display: flex; gap: 10px; flex-wrap: wrap; }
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
    .chip.active {
      background: var(--accent);
      color: #fff;
      border-color: var(--accent);
    }
    .chip-n {
      margin-left: 6px;
      font-size: 0.78rem;
      opacity: 0.7;
    }

    .list {
      columns: 330px;
      column-gap: 24px;
    }
    .card {
      break-inside: avoid;
      margin: 0 0 24px;
      display: block;
      width: 100%;
      background: var(--card);
      border: 1px solid rgba(229, 219, 207, 0.96);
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
      display: flex;
      align-items: center;
      justify-content: center;
      color: rgba(142, 67, 23, 0.45);
      font-size: 2.6rem;
      font-weight: 800;
    }
    .cover img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .cover img.broken { display: none; }
    .pin-badge {
      position: absolute;
      top: 12px;
      left: 12px;
      z-index: 1;
      background: var(--accent);
      color: #fff;
      font-size: 0.78rem;
      font-weight: 800;
      padding: 5px 12px;
      border-radius: 999px;
      box-shadow: 0 6px 16px rgba(204, 106, 45, 0.4);
    }
    .content { padding: 22px 24px 24px; }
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
      background: rgba(204,106,45,0.14);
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
    .link:hover { color: var(--accent); gap: 12px; }
    .card-actions {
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
    .repo-mini.locked:hover { color: var(--accent); text-decoration: underline; }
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
</style>
