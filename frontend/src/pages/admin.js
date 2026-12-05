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
    const API_BASE = "https://myblogbackend-njns.onrender.com";
    const AUTH_TOKEN_KEY = "adminToken";
    const message = document.getElementById("message");
    const projectList = document.getElementById("project-list");
    const logoutButton = document.getElementById("logout-button");
    const adminFilters = document.getElementById("admin-filters");
    const statusFilter = document.getElementById("status-filter");
    const tagFilter = document.getElementById("tag-filter");
    let allAdminProjects = [];
    let adminFilterStatus = "全部";
    let adminFilterTag = "全部";
    let authToken = localStorage.getItem(AUTH_TOKEN_KEY) || "";

    function setMessage(text, isError = false) {
      message.textContent = text;
      message.style.color = isError ? "#b91c1c" : "#64748b";
    }

    function escapeHtml(text) {
      return String(text ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
    }

    function redirectToLogin() {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      window.location.href = "/admin-login";
    }

    async function authFetch(url, options = {}) {
      const headers = { ...(options.headers || {}) };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }
      const response = await fetch(url, { ...options, headers });
      if (response.status === 401) {
        redirectToLogin();
        throw new Error("登录状态已失效，请重新登录。");
      }
      return response;
    }

    async function parseJsonResponse(response) {
      const raw = await response.text();
      try {
        return raw ? JSON.parse(raw) : {};
      } catch {
        throw new Error(`服务器返回异常（HTTP ${response.status}），后端可能未正常运行，请稍后重试。`);
      }
    }

    async function verifySession() {
      if (!authToken) {
        redirectToLogin();
        return false;
      }
      try {
        const response = await authFetch(`${API_BASE}/api/auth/verify`);
        return response.ok;
      } catch {
        redirectToLogin();
        return false;
      }
    }

    async function loadAdminProjects() {
      try {
        const response = await authFetch(`${API_BASE}/api/admin/projects`);
        if (!response.ok) {
          throw new Error("加载项目失败。");
        }
        allAdminProjects = await parseJsonResponse(response);
        buildAdminFilters();
        adminFilters.style.display = allAdminProjects.length ? "flex" : "none";
        renderProjects();
      } catch (error) {
        projectList.innerHTML = `<div class="project-card"><p>${escapeHtml(error.message)}</p></div>`;
      }
    }

    function buildAdminFilters() {
      const statuses = [
        { key: "全部", label: "全部" },
        { key: "published", label: "已发布" },
        { key: "draft", label: "草稿" },
      ];
      statusFilter.innerHTML =
        '<span class="label">状态</span>' +
        statuses
          .map(
            (s) =>
              `<button type="button" data-status="${s.key}" class="${s.key === adminFilterStatus ? "active" : ""}">${s.label}</button>`
          )
          .join("");

      const tagSet = new Set();
      allAdminProjects.forEach((p) => (p.tags || []).forEach((t) => tagSet.add(t)));
      const tags = ["全部", ...Array.from(tagSet).sort((a, b) => a.localeCompare(b, "zh"))];
      tagFilter.innerHTML =
        '<span class="label">标签</span>' +
        tags
          .map(
            (t) =>
              `<button type="button" data-tag="${escapeHtml(t)}" class="${t === adminFilterTag ? "active" : ""}">${escapeHtml(t)}</button>`
          )
          .join("");
    }

    function renderProjects() {
      const filtered = allAdminProjects.filter((p) => {
        const okStatus = adminFilterStatus === "全部" || (p.status || "published") === adminFilterStatus;
        const okTag = adminFilterTag === "全部" || (p.tags || []).includes(adminFilterTag);
        return okStatus && okTag;
      });

      if (!filtered.length) {
        projectList.innerHTML = "<div class='project-card'><p>没有匹配的项目。</p></div>";
        return;
      }

      projectList.innerHTML = filtered
        .map((project) => {
          const isDraftP = (project.status || "published") === "draft";
          const tags = Array.isArray(project.tags) ? project.tags : [];
          return `
          <article class="project-card${project.pinned ? " pinned" : ""}">
            <div class="meta-row">
              <span>${escapeHtml(project.date || "未设置日期")}</span>
              ${project.pinned ? '<span class="badge badge-pin">置顶</span>' : ""}
              <span class="badge ${isDraftP ? "badge-draft" : "badge-pub"}">${isDraftP ? "草稿" : "已发布"}</span>
              <span class="meta-pill">${project.videoUrl ? "含视频" : "无视频"}</span>
            </div>
            <h3>${escapeHtml(project.title)}</h3>
            <p>${escapeHtml(project.summary)}</p>
            ${tags.length ? `<div class="card-tags">${tags.map((t) => `<span class="ctag">${escapeHtml(t)}</span>`).join("")}</div>` : ""}
            <div class="card-actions">
              <button class="secondary" data-action="pin" data-id="${escapeHtml(project.id)}">${project.pinned ? "取消置顶" : "置顶"}</button>
              <button class="secondary" data-action="status" data-id="${escapeHtml(project.id)}">${isDraftP ? "发布" : "转草稿"}</button>
              <a class="secondary" href="/editor?id=${encodeURIComponent(project.id)}">编辑</a>
              <button class="danger" data-action="delete" data-id="${escapeHtml(project.id)}">删除</button>
            </div>
          </article>`;
        })
        .join("");
    }

    statusFilter.addEventListener("click", (event) => {
      const btn = event.target.closest("button[data-status]");
      if (!btn) return;
      adminFilterStatus = btn.dataset.status;
      buildAdminFilters();
      renderProjects();
    });

    tagFilter.addEventListener("click", (event) => {
      const btn = event.target.closest("button[data-tag]");
      if (!btn) return;
      adminFilterTag = btn.dataset.tag;
      buildAdminFilters();
      renderProjects();
    });

    logoutButton.addEventListener("click", async () => {
      try {
        await authFetch(`${API_BASE}/api/auth/logout`, { method: "POST" });
      } catch {}
      redirectToLogin();
    });

    projectList.addEventListener("click", async (event) => {
      const button = event.target.closest("button");
      if (!button) return;

      const id = button.dataset.id;
      const action = button.dataset.action;

      if (action === "pin" || action === "status") {
        const project = allAdminProjects.find((p) => p.id === id);
        if (!project) return;
        const body =
          action === "pin"
            ? { pinned: !project.pinned }
            : { status: (project.status || "published") === "draft" ? "published" : "draft" };
        try {
          const response = await authFetch(`${API_BASE}/api/projects/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body)
          });
          const result = await parseJsonResponse(response);
          if (!response.ok) {
            throw new Error(result.message || "操作失败。");
          }
          setMessage(
            action === "pin"
              ? (body.pinned ? "已置顶。" : "已取消置顶。")
              : (body.status === "draft" ? "已转为草稿。" : "已发布。")
          );
          await loadAdminProjects();
        } catch (error) {
          setMessage(error.message, true);
        }
      }

      if (action === "delete") {
        const confirmed = window.confirm("确定要删除这个项目吗？");
        if (!confirmed) return;

        try {
          const response = await authFetch(`${API_BASE}/api/projects/${id}`, { method: "DELETE" });
          const result = await parseJsonResponse(response);
          if (!response.ok) {
            throw new Error(result.message || "删除失败。");
          }
          setMessage("项目已删除。");
          await loadAdminProjects();
        } catch (error) {
          setMessage(error.message, true);
        }
      }
    });

    const visitorList = document.getElementById("visitor-list");

    function fmtDate(iso) {
      if (!iso) return "—";
      const d = new Date(iso);
      return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("zh-CN");
    }

    async function loadVisitors() {
      try {
        const response = await authFetch(`${API_BASE}/api/admin/visitors`);
        if (!response.ok) throw new Error("加载会员失败。");
        const list = await parseJsonResponse(response);
        if (!list.length) {
          visitorList.innerHTML = "<div class='project-card'><p>还没有注册用户。</p></div>";
          return;
        }
        visitorList.innerHTML = list
          .map(
            (v) => `
          <article class="project-card${v.member ? " pinned" : ""}">
            <div class="meta-row">
              <span>${escapeHtml(v.email)}</span>
              <span class="badge ${v.member ? "badge-pub" : "badge-draft"}">${v.member ? "会员" : "普通"}</span>
              ${v.pending ? `<span class="badge badge-draft">待认领</span>` : ""}
            </div>
            <p>${v.pending ? "管理员添加 · 本人尚未注册" : `注册：${fmtDate(v.createdAt)}`}${v.memberUntil ? ` · 会员到期：${fmtDate(v.memberUntil)}` : ""}</p>
            <div class="card-actions">
              <button class="secondary" data-vaction="extend" data-email="${escapeHtml(v.email)}">+1 个月</button>
              ${v.member ? `<button class="danger" data-vaction="revoke" data-email="${escapeHtml(v.email)}">取消会员</button>` : ""}
              <button class="danger" data-vaction="delete" data-email="${escapeHtml(v.email)}">删除</button>
            </div>
          </article>`
          )
          .join("");
      } catch (error) {
        visitorList.innerHTML = `<div class='project-card'><p>${escapeHtml(error.message)}</p></div>`;
      }
    }

    visitorList.addEventListener("click", async (event) => {
      const btn = event.target.closest("button[data-vaction]");
      if (!btn) return;
      const email = btn.dataset.email;
      const action = btn.dataset.vaction;
      try {
        if (action === "delete") {
          if (!confirm(`确定彻底删除会员账号「${email}」吗？该邮箱可重新注册。`)) return;
          const response = await authFetch(`${API_BASE}/api/admin/visitors/${encodeURIComponent(email)}`, {
            method: "DELETE",
          });
          const result = await parseJsonResponse(response);
          if (!response.ok) throw new Error(result.message || "删除失败。");
          setMessage("已删除会员账号。");
          await loadVisitors();
          return;
        }
        const body = action === "revoke" ? { revoke: true } : { extendMonths: 1 };
        const response = await authFetch(`${API_BASE}/api/admin/visitors/${encodeURIComponent(email)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const result = await parseJsonResponse(response);
        if (!response.ok) throw new Error(result.message || "操作失败。");
        setMessage(action === "revoke" ? "已取消会员。" : "已授予 / 续费 1 个月会员。");
        await loadVisitors();
      } catch (error) {
        setMessage(error.message, true);
      }
    });

    // 仅放行注册（建「待认领」普通账号，不开通会员）
    document.getElementById("visitor-approve-btn").addEventListener("click", async () => {
      const emailEl = document.getElementById("visitor-add-email");
      const email = (emailEl.value || "").trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        setMessage("请输入正确的邮箱。", true);
        return;
      }
      try {
        const response = await authFetch(`${API_BASE}/api/admin/visitors`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const result = await parseJsonResponse(response);
        if (!response.ok) throw new Error(result.message || "放行失败。");
        emailEl.value = "";
        setMessage("已放行该邮箱，本人可用它在登录页设置密码完成注册。");
        await loadVisitors();
      } catch (error) {
        setMessage(error.message, true);
      }
    });

    // 手动添加会员（邮箱可未注册）
    document.getElementById("visitor-add-btn").addEventListener("click", async () => {
      const emailEl = document.getElementById("visitor-add-email");
      const email = (emailEl.value || "").trim().toLowerCase();
      const months = Number(document.getElementById("visitor-add-months").value) || 1;
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        setMessage("请输入正确的邮箱。", true);
        return;
      }
      try {
        const response = await authFetch(`${API_BASE}/api/admin/visitors/${encodeURIComponent(email)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ extendMonths: months }),
        });
        const result = await parseJsonResponse(response);
        if (!response.ok) throw new Error(result.message || "添加失败。");
        emailEl.value = "";
        setMessage(result.pending ? `已添加待认领会员（${months} 个月）。` : `已授予 / 续费 ${months} 个月会员。`);
        await loadVisitors();
      } catch (error) {
        setMessage(error.message, true);
      }
    });

    verifySession().then((ok) => {
      if (!ok) return;
      loadAdminProjects();
      loadVisitors();
    });

    (function () {
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      document.addEventListener("click", function (event) {
        const target = event.target.closest("button");
        if (!target) return;
        const rect = target.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const ripple = document.createElement("span");
        ripple.className = "ripple";
        ripple.style.width = ripple.style.height = `${size}px`;
        ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
        target.appendChild(ripple);
        ripple.addEventListener("animationend", function () { ripple.remove(); });
      });
    })();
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
