import { projectLoginUrl } from "../lib/project-login.js";
import { likeButton, bindLikes } from "../lib/like-button.js";
import x2Diagram from "../components/x2-diagram.html?raw";
import "../styles/x2.css";
import { presentProject, projectSummaryHtml, usesX2Diagram } from "../lib/project-copy.js";
import {
  canonicalizeTags,
  partitionFilters,
  projectMatchesCategory,
  canonicalTag,
  normTag,
} from "../lib/project-filters.js";

export function startPage() {
  const stops = [];
  const docAdd = Document.prototype.addEventListener;
  const docRemove = Document.prototype.removeEventListener;
  const winAdd = Window.prototype.addEventListener;
  const winRemove = Window.prototype.removeEventListener;
  let patched = false;
  try {
    document.addEventListener = function (type, fn, opts) {
      docAdd.call(document, type, fn, opts);
      stops.push(() => docRemove.call(document, type, fn, opts));
    };
    window.addEventListener = function (type, fn, opts) {
      winAdd.call(window, type, fn, opts);
      stops.push(() => winRemove.call(window, type, fn, opts));
    };
    patched = true;
  } catch {
    patched = false;
  }
  try {
    const API_BASE = (location.hostname === "localhost" || location.hostname === "127.0.0.1")
      ? location.origin
      : "https://myblogbackend-njns.onrender.com";

    function accessHeaders() {
      const headers = {};
      const visitor = localStorage.getItem("visitorAccessToken");
      if (visitor) headers["X-Access-Token"] = visitor;
      const admin = localStorage.getItem("adminToken");
      if (admin) headers["Authorization"] = `Bearer ${admin}`;
      return headers;
    }

    const listEl = document.getElementById("projects-list");
    const toolbar = document.getElementById("toolbar");
    const filtersEl = document.getElementById("filters");
    const searchInput = document.getElementById("search");

    let allProjects = [];
    let activeCategory = "全部";
    let searchTerm = "";
    let sortOrder = "newest";
    let showMore = false;

    // 置顶项目始终排在前，其余按日期（新→旧 或 旧→新）排序。
    function sortProjects(list) {
      return list.slice().sort((a, b) => {
        const pa = a.pinned ? 1 : 0;
        const pb = b.pinned ? 1 : 0;
        if (pa !== pb) return pb - pa;
        const da = a.date || "";
        const db = b.date || "";
        return sortOrder === "newest" ? db.localeCompare(da) : da.localeCompare(db);
      });
    }

    function escapeHtml(text) {
      return String(text ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
    }

    function firstChar(text) {
      const trimmed = String(text || "").trim();
      return trimmed ? escapeHtml(trimmed.charAt(0)) : "◎";
    }

    function projectTags(project) {
      const tags = Array.isArray(project.tags) ? project.tags.filter(Boolean) : [];
      return canonicalizeTags(tags);
    }

    function delay(ms) {
      return new Promise((resolve) => setTimeout(resolve, ms));
    }

    // Render 免费实例闲置后会休眠，下次访问需 30~60s 冷启动，期间请求会失败
    // 或被网关返回 5xx（响应体不是我们的 JSON）。这里带退避重试，自动撑过冷启动。
    const RETRY_DELAYS = [1500, 2500, 4000, 6000, 8000, 10000];
    const COLD_START_STATUSES = new Set([502, 503, 504]);

    async function fetchWithWake(url, options = {}, { retries = 6, onWaking } = {}) {
      let lastError;
      for (let attempt = 0; ; attempt++) {
        try {
          const response = await fetch(url, options);
          const raw = await response.text();
          let data = null;
          try {
            data = raw ? JSON.parse(raw) : null;
          } catch {
            data = null;
          }
          const looksColdStart = COLD_START_STATUSES.has(response.status) && data === null;
          if (looksColdStart && attempt < retries) {
            if (onWaking) onWaking(attempt + 1);
            await delay(RETRY_DELAYS[Math.min(attempt, RETRY_DELAYS.length - 1)]);
            continue;
          }
          return { ok: response.ok, status: response.status, data };
        } catch (error) {
          lastError = error;
          if (attempt < retries) {
            if (onWaking) onWaking(attempt + 1);
            await delay(RETRY_DELAYS[Math.min(attempt, RETRY_DELAYS.length - 1)]);
            continue;
          }
          throw lastError;
        }
      }
    }

    function cardHtml(project, index) {
      const tagsHtml = projectTags(project)
        .slice(0, 4)
        .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
        .join("");
      const diagram = usesX2Diagram(project);
      const cover = project.coverImage;
      return `
        <article class="card${diagram ? " x2-card" : ""}" style="--i:${index}">
          <div class="cover${diagram || cover ? "" : " cover-empty"}">
            ${project.pinned ? '<span class="pin-badge">★ 置顶</span>' : ""}
            <span class="cover-ph">${firstChar(project.title)}</span>
            ${diagram ? x2Diagram : cover ? `<img src="${escapeHtml(cover)}" alt=""
                 loading="lazy" referrerpolicy="no-referrer"
                 onerror="this.classList.add('broken'); this.parentElement.classList.add('cover-fallback')">` : ""}
          </div>
          <div class="content">
            <div class="meta">${escapeHtml(project.date || "未设置日期")}</div>
            <h2 class="title">${escapeHtml(project.title)}</h2>
            <p class="summary">${projectSummaryHtml(project)}</p>
            <div class="tags">
              ${tagsHtml}
              ${project.videoUrl ? '<span class="tag tag-soft">含演示视频</span>' : ""}
            </div>
            <div class="card-actions">
              <a class="link" href="/project/${encodeURIComponent(project.id)}">查看全文 →</a>
              ${project.repoUrl ? `<a class="repo-mini" href="/project/${encodeURIComponent(project.id)}" title="站内浏览源码"><svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0016 8c0-4.42-3.58-8-8-8z"></path></svg>源码</a>`
                : (project.repoLogin ? '<a class="repo-mini locked" href="/welcome" title="登录后可浏览源码">登录后看源码</a>' : "")}
            </div>
            ${likeButton(project)}
          </div>
        </article>`;
    }

    function chipButton(name, count, active) {
      return `<button type="button" class="chip${active ? " active" : ""}" data-cat="${escapeHtml(name)}">${escapeHtml(name)}<span class="chip-n">${count}</span></button>`;
    }

    function buildFilters() {
      const filtersMore = document.getElementById("filters-more");
      const { primary, secondary } = partitionFilters(allProjects, projectTags);
      filtersEl.innerHTML = [
        chipButton("全部", allProjects.length, activeCategory === "全部"),
        ...primary.map((item) => chipButton(item.name, item.count, normTag(item.name) === normTag(activeCategory))),
        secondary.length
          ? `<button type="button" class="chip more" data-more="1" aria-expanded="${showMore ? "true" : "false"}">${showMore ? "收起" : "更多"}</button>`
          : "",
      ].join("");
      if (filtersMore) {
        filtersMore.hidden = !showMore || !secondary.length;
        filtersMore.innerHTML = secondary
          .map((item) => chipButton(item.name, item.count, normTag(item.name) === normTag(activeCategory)))
          .join("");
      }
    }

    function render(animate = false) {
      listEl.classList.toggle("no-anim", !animate);
      const filtered = allProjects.filter((project) => {
        const inCategory = projectMatchesCategory(projectTags(project), activeCategory);
        const haystack = `${project.title || ""} ${project.summary || ""} ${projectTags(project).join(" ")}`.toLowerCase();
        const inSearch = !searchTerm || haystack.includes(searchTerm);
        return inCategory && inSearch;
      });

      if (!filtered.length) {
        listEl.innerHTML = `<div class="empty">没有匹配的项目，换个关键词或分类试试。</div>`;
        return;
      }

      listEl.innerHTML = sortProjects(filtered).map((project, index) => cardHtml(project, index)).join("");
      attachCardTilt();
    }

    // 鼠标在卡片上移动时做 3D 倾斜，离开时复位（尊重 prefers-reduced-motion）。
    function attachCardTilt() {
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }
      document.querySelectorAll(".card").forEach((card) => {
        card.addEventListener("mousemove", (event) => {
          const rect = card.getBoundingClientRect();
          const px = (event.clientX - rect.left) / rect.width - 0.5;
          const py = (event.clientY - rect.top) / rect.height - 0.5;
          card.style.transition = "transform 80ms ease";
          card.style.transform =
            `perspective(1000px) rotateX(${(-py * 4).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg) translateY(-5px)`;
        });
        card.addEventListener("mouseleave", () => {
          card.style.transition = "transform 320ms ease, box-shadow 320ms ease";
          card.style.transform = "";
        });
      });
    }

    function onFilterClick(event) {
      const more = event.target.closest("[data-more]");
      if (more) {
        showMore = !showMore;
        buildFilters();
        return;
      }
      const chip = event.target.closest(".chip[data-cat]");
      if (!chip) return;
      activeCategory = chip.dataset.cat;
      buildFilters();
      render(false);
    }
    filtersEl.addEventListener("click", onFilterClick);
    document.getElementById("filters-more").addEventListener("click", onFilterClick);

    searchInput.addEventListener("input", () => {
      searchTerm = searchInput.value.trim().toLowerCase();
      render(false);
    });

    document.getElementById("sort-toggle").addEventListener("click", (event) => {
      sortOrder = sortOrder === "newest" ? "oldest" : "newest";
      event.currentTarget.textContent = sortOrder === "newest" ? "最新优先" : "最早优先";
      render(false);
    });

    async function loadProjects() {
      listEl.innerHTML = "<div class='empty'>正在加载项目...</div>";

      try {
        const result = await fetchWithWake(
          `${API_BASE}/api/projects`,
          { headers: accessHeaders() },
          {
            onWaking: (n) => {
              listEl.innerHTML =
                `<div class='empty'>服务器正在唤醒，请稍候…（第 ${n} 次重试）<br>免费服务器闲置后会休眠，首次访问需要 30~60 秒。</div>`;
            },
          }
        );

        if (result.status === 401) {
          window.location.replace(projectLoginUrl());
          return;
        }
        if (!result.ok) {
          throw new Error("加载项目失败。");
        }
        const projects = result.data;
        if (!Array.isArray(projects)) {
          throw new Error("服务器返回异常，请稍后重试。");
        }

        if (!projects.length) {
          listEl.innerHTML = "<div class='empty'>暂时还没有已发布的项目。</div>";
          return;
        }

        allProjects = projects.map((project) => presentProject(project));

        // 支持从详情页点击标签跳转过来时预选该分类（/projects?tag=视觉）。
        const wantTag = new URLSearchParams(window.location.search).get("tag");
        if (wantTag) {
          const present = new Set();
          allProjects.forEach((project) => projectTags(project).forEach((tag) => present.add(normTag(tag))));
          const wanted = canonicalTag(wantTag);
          if (present.has(normTag(wanted)) || ["视觉", "语音", "AI", "机器人", "嵌入式"].includes(wanted)) {
            activeCategory = wanted;
            const parts = partitionFilters(allProjects, projectTags);
            if (parts.secondary.some((item) => normTag(item.name) === normTag(wanted))) showMore = true;
          }
        }

        buildFilters();
        toolbar.style.display = "flex";
        render(true);
      } catch (error) {
        listEl.innerHTML = `<div class="error">${escapeHtml(error.message)}</div>`;
      }
    }

    bindLikes(listEl, API_BASE, accessHeaders, "project", (id, data) => {
      const item = allProjects.find(item => String(item.id) === id);
      if (item) Object.assign(item, { liked: data.liked, likeCount: data.likeCount, likesUnavailable: false });
    });
    loadProjects();
  } finally {
    if (patched) {
      delete document.addEventListener;
      delete window.addEventListener;
    }
  }
  return () => {
    for (const stop of stops) {
      try { stop(); } catch { /* listener already gone */ }
    }
  };
}
