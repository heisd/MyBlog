import { getApiBase } from "../lib/api-base.js";
import { adminKey, signOut, verifyAdmin } from "../lib/admin-api.js";
import "../lib/md-html.js";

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
    const API_BASE = getApiBase();
    const TAG_SUGGESTIONS = ["视觉", "语音", "AI", "机器人", "嵌入式"];

    let editingId = new URLSearchParams(location.search).get("id");
    let currentTags = [];
    let editorMode = "html"; // 'html' | 'md'
    let dirty = false; // 是否有未保存修改（含工具栏/上传/导入等程序化改动）

    const $ = (id) => document.getElementById(id);
    const titleEl = $("title");
    const titleCount = $("title-count");
    const summaryEl = $("summary");
    const contentEl = $("content");
    const coverImageEl = $("coverImage");
    const repoUrlEl = $("repoUrl");
    const videoUrlEl = $("videoUrl");
    const isPinnedEl = $("isPinned");
    const previewTitle = $("preview-title");
    const previewContent = $("preview-content");
    const tagField = $("tagField");
    const tagChips = $("tag-chips");
    const tagSuggest = $("tag-suggest");
    const toast = $("toast");
    const split = $("split");
    const editorBody = $("editor-body");

    function escapeHtml(text) {
      return String(text ?? "")
        .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
    }

    // 标记存在未保存修改。程序化修改内容/字段（工具栏、上传、导入、标签等）后调用，
    // 因为这些不会触发 input 事件。加载期间的标记会被 init() 末尾的 dirty=false 清掉。
    function markDirty() { dirty = true; }

    let toastTimer = null;
    function showToast(text, kind = "") {
      toast.textContent = text;
      toast.className = `toast show ${kind}`;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { toast.className = "toast"; }, 2600);
    }

    /* ===== 鉴权 ===== */
    async function authFetch(url, options = {}) {
      const headers = { ...(options.headers || {}) };
      const authToken = localStorage.getItem(adminKey);
      if (authToken) headers.Authorization = `Bearer ${authToken}`;
      const response = await fetch(url, { ...options, headers });
      if (response.status === 401) {
        signOut();
        throw new Error("登录状态已失效，请重新登录。");
      }
      return response;
    }
    async function parseJsonResponse(response) {
      const raw = await response.text();
      try { return raw ? JSON.parse(raw) : {}; }
      catch { throw new Error(`服务器返回异常（HTTP ${response.status}），请稍后重试。`); }
    }
    async function verifySession() {
      try {
        await verifyAdmin();
        return true;
      } catch (error) {
        const retry = document.createElement("button");
        retry.className = "btn ghost";
        retry.textContent = "重新加载";
        retry.onclick = () => location.reload();
        $("loading-screen").replaceChildren(error.message, retry);
        return false;
      }
    }

    /* ===== 编辑模式（HTML / Markdown）与转换 ===== */
    const MD = window.MDHTML || null;
    // 始终返回 HTML（最终保存格式）。Markdown 模式下转换后返回。
    function getContentHtml() {
      if (editorMode === "md" && MD) return MD.mdToHtml(contentEl.value);
      return contentEl.value;
    }
    function updateContentPlaceholder() {
      contentEl.placeholder =
        editorMode === "md"
          ? "在这里用 Markdown 撰写正文。支持 # 标题、**粗体**、- 列表、```代码块```、[链接](url)、![图片](url)、表格等；也可内嵌 HTML。"
          : "在这里撰写正文（支持 HTML）。可使用上方工具栏快速插入标题、列表、代码块、图片等。";
    }
    function switchMode(mode) {
      if (mode === editorMode) return;
      if (!MD) { showToast("转换组件未加载，无法切换模式。", "error"); return; }
      // 转换当前正文
      contentEl.value =
        mode === "md" ? MD.htmlToMd(contentEl.value) : MD.mdToHtml(contentEl.value);
      editorMode = mode;
      document.querySelectorAll("#mode-tabs button").forEach((b) =>
        b.classList.toggle("active", b.dataset.em === mode)
      );
      updateContentPlaceholder();
      syncPreview();
      contentEl.focus();
    }
    document.getElementById("mode-tabs").addEventListener("click", (event) => {
      const btn = event.target.closest("button[data-em]");
      if (btn) switchMode(btn.dataset.em);
    });

    /* ===== KaTeX 数学公式渲染（可选增强，失败则降级显示源码） ===== */
    function renderMath(el) {
      if (!el || typeof window.renderMathInElement !== "function") return;
      try {
        window.renderMathInElement(el, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false },
          ],
          throwOnError: false,
          ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"],
        });
      } catch (e) { /* 降级：保留源码 */ }
    }

    /* ===== 实时预览 ===== */
    function syncPreview() {
      const html = getContentHtml().trim();
      previewContent.innerHTML = html || '<p class="preview-empty">正文预览会实时显示在这里。</p>';
      renderMath(previewContent);
    }
    // KaTeX 脚本异步加载完成后，补渲染一次预览
    window.addEventListener("load", () => renderMath(previewContent));
    function syncTitlePreview() {
      previewTitle.textContent = titleEl.value.trim();
      titleCount.textContent = `${titleEl.value.length}/100`;
    }
    contentEl.addEventListener("input", syncPreview);
    titleEl.addEventListener("input", syncTitlePreview);

    /* ===== 视图模式 ===== */
    $("view-tabs").addEventListener("click", (event) => {
      const btn = event.target.closest("button[data-mode]");
      if (!btn) return;
      split.className = `split mode-${btn.dataset.mode}`;
      $("view-tabs").querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
    });

    /* ===== 侧边栏开合 ===== */
    $("sidebar-toggle").addEventListener("click", () => {
      editorBody.classList.toggle("sidebar-hidden");
    });

    /* ===== 工具栏：在 textarea 中插入/包裹内容 ===== */
    function insertIntoContent(snippet) {
      const start = contentEl.selectionStart ?? contentEl.value.length;
      const end = contentEl.selectionEnd ?? contentEl.value.length;
      contentEl.value = contentEl.value.slice(0, start) + snippet + contentEl.value.slice(end);
      const caret = start + snippet.length;
      contentEl.focus();
      contentEl.setSelectionRange(caret, caret);
      syncPreview();
      markDirty();
    }
    function wrapSelection(before, after, placeholder = "") {
      const start = contentEl.selectionStart ?? 0;
      const end = contentEl.selectionEnd ?? 0;
      const selected = contentEl.value.slice(start, end) || placeholder;
      const text = before + selected + after;
      contentEl.value = contentEl.value.slice(0, start) + text + contentEl.value.slice(end);
      const caret = start + before.length + selected.length + after.length;
      contentEl.focus();
      contentEl.setSelectionRange(caret, caret);
      syncPreview();
      markDirty();
    }

    const MD_WRAP = { strong: ["**", "**"], em: ["*", "*"], s: ["~~", "~~"] };
    $("toolbar").addEventListener("click", (event) => {
      const tool = event.target.closest(".tool");
      if (!tool) return;
      const md = editorMode === "md";

      if (tool.dataset.h) {
        const n = tool.dataset.h;
        if (md) insertIntoContent(`\n${"#".repeat(+n)} 标题\n`);
        else wrapSelection(`<h${n}>`, `</h${n}>`, "标题");
        return;
      }
      if (tool.dataset.wrap) {
        if (md) { const w = MD_WRAP[tool.dataset.wrap]; wrapSelection(w[0], w[1], "文字"); }
        else wrapSelection(`<${tool.dataset.wrap}>`, `</${tool.dataset.wrap}>`, "文字");
        return;
      }
      if (tool.dataset.block) {
        if (md) insertIntoContent(`\n> 引用内容\n`);
        else wrapSelection(`<blockquote>`, `</blockquote>`, "引用内容");
        return;
      }
      if (tool.dataset.list) {
        const tag = tool.dataset.list;
        if (md) insertIntoContent(tag === "ul" ? `\n- 列表项\n- 列表项\n` : `\n1. 列表项\n2. 列表项\n`);
        else insertIntoContent(`\n<${tag}>\n  <li>列表项</li>\n  <li>列表项</li>\n</${tag}>\n`);
        return;
      }
      if (tool.hasAttribute("data-code")) {
        if (md) insertIntoContent("\n```\n在这里粘贴代码\n```\n");
        else insertIntoContent(`\n<pre><code>在这里粘贴代码</code></pre>\n`);
        return;
      }
      if (tool.hasAttribute("data-link")) {
        const url = prompt("请输入链接地址：", "https://");
        if (!url) return;
        if (md) wrapSelection("[", `](${url})`, "链接文字");
        else wrapSelection(`<a href="${escapeHtml(url)}" target="_blank" rel="noopener">`, "</a>", "链接文字");
        return;
      }
      if (tool.hasAttribute("data-table")) {
        if (md) insertIntoContent(`\n| 表头1 | 表头2 |\n| --- | --- |\n| 内容 | 内容 |\n`);
        else insertIntoContent(`\n<table>\n  <thead><tr><th>表头1</th><th>表头2</th></tr></thead>\n  <tbody>\n    <tr><td>内容</td><td>内容</td></tr>\n  </tbody>\n</table>\n`);
        return;
      }
      if (tool.hasAttribute("data-task")) {
        if (md) insertIntoContent(`\n- [ ] 待办事项\n- [x] 已完成\n`);
        else insertIntoContent(`\n<ul class="task-list">\n  <li class="task-list-item"><input type="checkbox" disabled> 待办事项</li>\n  <li class="task-list-item"><input type="checkbox" disabled checked> 已完成</li>\n</ul>\n`);
        return;
      }
      if (tool.hasAttribute("data-math")) {
        // 数学公式两种模式通用：保留 $...$，由 KaTeX 渲染
        wrapSelection("$", "$", "E=mc^2");
        return;
      }
    });

    /* ===== 标签 ===== */
    function renderTags() {
      tagChips.innerHTML = currentTags
        .map((tag) => `<span class="tag-pill">${escapeHtml(tag)}<button type="button" data-tag="${escapeHtml(tag)}" aria-label="移除">×</button></span>`)
        .join("");
    }
    function setTags(tags) {
      const seen = new Set();
      currentTags = [];
      (Array.isArray(tags) ? tags : []).forEach((value) => {
        const tag = String(value).trim().slice(0, 24);
        if (tag && !seen.has(tag)) { seen.add(tag); currentTags.push(tag); }
      });
      renderTags();
    }
    function addTag(value) {
      const tag = String(value || "").trim().slice(0, 24);
      if (!tag || currentTags.length >= 12 || currentTags.includes(tag)) return;
      currentTags.push(tag);
      renderTags();
      markDirty();
    }
    function removeTag(tag) { currentTags = currentTags.filter((t) => t !== tag); renderTags(); markDirty(); }
    function flushPendingTag() {
      if (tagField.value.trim()) { addTag(tagField.value); tagField.value = ""; }
    }
    tagField.addEventListener("keydown", (event) => {
      if (["Enter", ",", "，", "、"].includes(event.key)) { event.preventDefault(); flushPendingTag(); }
      else if (event.key === "Backspace" && !tagField.value && currentTags.length) { removeTag(currentTags[currentTags.length - 1]); }
    });
    tagField.addEventListener("blur", flushPendingTag);
    tagChips.addEventListener("click", (event) => {
      const btn = event.target.closest("button[data-tag]");
      if (btn) removeTag(btn.dataset.tag);
    });
    TAG_SUGGESTIONS.forEach((suggestion) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = `+ ${suggestion}`;
      button.addEventListener("click", () => addTag(suggestion));
      tagSuggest.appendChild(button);
    });

    /* ===== 文件卡片 / 拖拽 ===== */
    function fileExt(name) {
      const match = /\.([a-z0-9]+)$/i.exec(name || "");
      return match ? match[1].toUpperCase() : "FILE";
    }
    function removeFileAt(input, index) {
      const dt = new DataTransfer();
      Array.from(input.files).forEach((file, i) => { if (i !== index) dt.items.add(file); });
      input.files = dt.files;
    }
    function renderChips(input) {
      const chips = $(`${input.id}-chips`);
      if (!chips) return;
      chips.innerHTML = "";
      Array.from(input.files || []).forEach((file, index) => {
        const chip = document.createElement("div");
        chip.className = "file-chip";
        const ext = document.createElement("span");
        ext.className = "ext";
        ext.textContent = fileExt(file.name);
        const nm = document.createElement("span");
        nm.className = "nm";
        nm.textContent = file.name;
        nm.title = file.name;
        const rm = document.createElement("button");
        rm.type = "button";
        rm.className = "rm";
        rm.textContent = "×";
        rm.setAttribute("aria-label", "移除文件");
        rm.addEventListener("click", () => { removeFileAt(input, index); renderChips(input); });
        chip.append(ext, nm, rm);
        chips.appendChild(chip);
      });
    }
    function clearFileInput(input) { input.value = ""; renderChips(input); }
    function setupDropzone(input) {
      const zone = input.closest(".dropzone");
      input.addEventListener("change", () => renderChips(input));
      if (!zone) return;
      ["dragenter", "dragover"].forEach((type) => zone.addEventListener(type, (e) => { e.preventDefault(); zone.classList.add("dragover"); }));
      ["dragleave", "drop"].forEach((type) => zone.addEventListener(type, (e) => { e.preventDefault(); zone.classList.remove("dragover"); }));
      zone.addEventListener("drop", (event) => {
        const dropped = Array.from(event.dataTransfer.files || []);
        if (!dropped.length) return;
        const dt = new DataTransfer();
        if (input.multiple) {
          Array.from(input.files).forEach((file) => dt.items.add(file));
          dropped.forEach((file) => dt.items.add(file));
        } else { dt.items.add(dropped[0]); }
        input.files = dt.files;
        renderChips(input);
      });
    }
    ["coverFile", "videoFile"].forEach((id) => setupDropzone($(id)));
    $("contentImageFile").addEventListener("change", () => renderChips($("contentImageFile")));
    $("docFile").addEventListener("change", () => renderChips($("docFile")));

    /* ===== 封面预览 ===== */
    const coverPreviewWrap = $("cover-preview-wrap");
    const coverPreview = $("cover-preview");
    function showCoverPreview(url) {
      if (url) { coverPreview.src = url; coverPreviewWrap.classList.add("show"); }
      else { coverPreview.removeAttribute("src"); coverPreviewWrap.classList.remove("show"); }
    }
    coverImageEl.addEventListener("input", () => showCoverPreview(coverImageEl.value.trim()));
    $("cover-remove").addEventListener("click", () => {
      coverImageEl.value = "";
      $("coverFile").value = "";
      showCoverPreview("");
      $("cover-upload-status").textContent = "已移除封面，可重新上传或粘贴链接。";
      markDirty();
    });

    /* ===== 上传：封面 / 视频 / 正文图片 ===== */
    $("upload-cover-button").addEventListener("click", async () => {
      const file = $("coverFile").files[0];
      const statusEl = $("cover-upload-status");
      if (!file) { statusEl.textContent = "请先选择一张本地图片。"; return; }
      try {
        statusEl.textContent = `正在上传：${file.name}`;
        const formData = new FormData();
        formData.append("image", file);
        const response = await authFetch(`${API_BASE}/api/uploads/image`, { method: "POST", body: formData });
        const result = await parseJsonResponse(response);
        if (!response.ok) throw new Error(result.message || "图片上传失败。");
        coverImageEl.value = result.imageUrl;
        showCoverPreview(result.imageUrl);
        statusEl.textContent = "封面上传成功，链接已自动填入。";
        clearFileInput($("coverFile"));
        markDirty();
      } catch (error) { statusEl.textContent = error.message; showToast(error.message, "error"); }
    });

    $("upload-video-button").addEventListener("click", async () => {
      const file = $("videoFile").files[0];
      const statusEl = $("upload-status");
      if (!file) { statusEl.textContent = "请先选择一个本地视频文件。"; return; }
      try {
        statusEl.textContent = `正在上传：${file.name}`;
        const formData = new FormData();
        formData.append("video", file);
        const response = await authFetch(`${API_BASE}/api/uploads/video`, { method: "POST", body: formData });
        const result = await parseJsonResponse(response);
        if (!response.ok) throw new Error(result.message || "视频上传失败。");
        videoUrlEl.value = result.videoUrl;
        statusEl.textContent = "视频上传成功，链接已自动填入。";
        clearFileInput($("videoFile"));
        markDirty();
      } catch (error) { statusEl.textContent = error.message; showToast(error.message, "error"); }
    });

    $("tool-image").addEventListener("click", () => $("contentImageFile").click());
    $("contentImageFile").addEventListener("change", async () => {
      const files = Array.from($("contentImageFile").files || []);
      if (!files.length) return;
      try {
        let done = 0;
        for (const file of files) {
          showToast(`正在上传图片（${done + 1}/${files.length}）…`);
          const formData = new FormData();
          formData.append("image", file);
          const response = await authFetch(`${API_BASE}/api/uploads/image`, { method: "POST", body: formData });
          const result = await parseJsonResponse(response);
          if (!response.ok) throw new Error(result.message || `「${file.name}」上传失败。`);
          if (editorMode === "md") insertIntoContent(`\n![](${result.imageUrl})\n`);
          else insertIntoContent(`\n<img src="${escapeHtml(result.imageUrl)}" alt="" style="max-width:100%;border-radius:8px;" />\n`);
          done += 1;
        }
        showToast(`已插入 ${done} 张图片。`, "ok");
        clearFileInput($("contentImageFile"));
      } catch (error) { showToast(error.message, "error"); }
    });

    /* ===== 导入文档 ===== */
    const replaceModal = $("replace-modal");
    const replaceModalBody = $("replace-modal-body");
    function askReplace(items) {
      return new Promise((resolve) => {
        replaceModalBody.innerHTML = items
          .map((item) => `<div class="modal-row"><b>${escapeHtml(item.label)}</b><br>当前：${escapeHtml(item.current)}<br><span class="modal-detected">识别：${escapeHtml(item.detected)}</span></div>`)
          .join("");
        replaceModal.classList.add("open");
        const finish = (result) => {
          replaceModal.classList.remove("open");
          $("replace-apply").removeEventListener("click", onApply);
          $("replace-keep").removeEventListener("click", onKeep);
          resolve(result);
        };
        const onApply = () => finish(true);
        const onKeep = () => finish(false);
        $("replace-apply").addEventListener("click", onApply);
        $("replace-keep").addEventListener("click", onKeep);
      });
    }
    $("import-doc-button").addEventListener("click", () => $("docFile").click());
    $("docFile").addEventListener("change", async () => {
      const file = $("docFile").files[0];
      const statusEl = $("doc-import-status");
      if (!file) return;
      try {
        statusEl.textContent = `正在解析：${file.name}`;
        const formData = new FormData();
        formData.append("document", file);
        const response = await authFetch(`${API_BASE}/api/uploads/document`, { method: "POST", body: formData });
        const result = await parseJsonResponse(response);
        if (!response.ok) throw new Error(result.message || "文档解析失败。");
        // 服务器返回 HTML；Markdown 模式下转换后再插入。
        const imported = result.html || "";
        insertIntoContent(editorMode === "md" && MD ? MD.htmlToMd(imported) : imported);

        const filled = [];
        const conflicts = [];
        if (result.title) {
          if (!titleEl.value.trim()) { titleEl.value = result.title; syncTitlePreview(); filled.push("标题"); }
          else if (titleEl.value.trim() !== result.title) conflicts.push({ label: "标题", el: titleEl, detected: result.title, current: titleEl.value.trim() });
        }
        if (result.summary) {
          if (!summaryEl.value.trim()) { summaryEl.value = result.summary; filled.push("摘要"); }
          else if (summaryEl.value.trim() !== result.summary) conflicts.push({ label: "摘要", el: summaryEl, detected: result.summary, current: summaryEl.value.trim() });
        }
        const headings = (result.outline || []).length;
        statusEl.textContent = `已导入正文${headings ? `（识别 ${headings} 个标题）` : ""}${filled.length ? `，已填入${filled.join("、")}` : ""}。`;
        clearFileInput($("docFile"));

        if (conflicts.length) {
          const replace = await askReplace(conflicts);
          if (replace) { conflicts.forEach((item) => { item.el.value = item.detected; }); syncTitlePreview(); statusEl.textContent += " 已用识别结果替换。"; }
          else statusEl.textContent += ` ${conflicts.map((i) => i.label).join("、")}保留原内容。`;
        }
        showToast("文档已导入正文。", "ok");
      } catch (error) { statusEl.textContent = error.message; showToast(error.message, "error"); }
    });

    /* ===== 保存 ===== */
    function collectPayload(status) {
      flushPendingTag();
      return {
        title: titleEl.value.trim(),
        summary: summaryEl.value.trim(),
        coverImage: coverImageEl.value.trim(),
        videoUrl: videoUrlEl.value.trim(),
        repoUrl: repoUrlEl.value.trim(),
        content: getContentHtml().trim(),
        tags: currentTags,
        status,
        pinned: isPinnedEl.checked,
      };
    }
    function validate(payload) {
      const fieldNames = { title: "标题", summary: "摘要", content: "正文", coverImage: "封面图片" };
      for (const key of ["title", "summary", "content", "coverImage"]) {
        if (!payload[key]) {
          if (key !== "title" && key !== "content") editorBody.classList.remove("sidebar-hidden");
          return `请填写「${fieldNames[key]}」后再保存。`;
        }
      }
      return null;
    }
    async function save(status) {
      const payload = collectPayload(status);
      const error = validate(payload);
      if (error) { showToast(error, "error"); return; }

      const buttons = [$("save-draft"), $("publish")];
      buttons.forEach((b) => (b.disabled = true));
      try {
        const method = editingId ? "PUT" : "POST";
        const url = editingId ? `${API_BASE}/api/projects/${editingId}` : `${API_BASE}/api/projects`;
        const response = await authFetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const result = await parseJsonResponse(response);
        if (!response.ok) throw new Error(result.message || "保存失败。");
        if (!editingId && result.id) {
          editingId = result.id;
          history.replaceState(null, "", `/editor?id=${encodeURIComponent(result.id)}`);
        }
        dirty = false; // 仅在保存成功后重置，失败时保留未保存提示
        showToast(status === "draft" ? "已保存为草稿。" : "已发布到前台。", "ok");
      } catch (err) {
        showToast(err.message, "error");
      } finally {
        buttons.forEach((b) => (b.disabled = false));
      }
    }
    $("save-draft").addEventListener("click", () => save("draft"));
    $("publish").addEventListener("click", () => save("published"));

    // 离开前提醒：直接输入的字段用 input 事件标脏；置顶用 change 事件。
    [titleEl, summaryEl, contentEl, coverImageEl, repoUrlEl, videoUrlEl].forEach((el) =>
      el.addEventListener("input", markDirty)
    );
    isPinnedEl.addEventListener("change", markDirty);
    window.addEventListener("beforeunload", (event) => {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = "";
    });

    /* ===== 加载编辑数据 ===== */
    async function loadForEdit(id) {
      const response = await authFetch(`${API_BASE}/api/projects/${id}`);
      if (!response.ok) throw new Error("加载文章详情失败。");
      const project = await parseJsonResponse(response);
      titleEl.value = project.title || "";
      summaryEl.value = project.summary || "";
      contentEl.value = project.content || "";
      coverImageEl.value = project.coverImage || "";
      videoUrlEl.value = project.videoUrl || "";
      repoUrlEl.value = project.repoUrl || "";
      isPinnedEl.checked = Boolean(project.pinned);
      setTags(project.tags || []);
      showCoverPreview(project.coverImage || "");
      syncTitlePreview();
      syncPreview();
    }

    (async function init() {
      updateContentPlaceholder();
      const ok = await verifySession();
      if (!ok) return;
      try {
        if (editingId) {
          await loadForEdit(editingId);
        } else {
          syncTitlePreview();
          syncPreview();
        }
      } catch (error) {
        showToast(error.message, "error");
      } finally {
        $("loading-screen").style.display = "none";
        dirty = false;
      }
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
