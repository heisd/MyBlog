<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import { startPage } from "./editor.js";

let stop = () => {};
onMounted(() => {
  stop = startPage() || (() => {});
});
onBeforeUnmount(() => stop());
</script>

<template>
  <div class="loading-screen" id="loading-screen">正在加载编辑器…</div>

  <div class="editor-shell">
    <!-- 顶栏 -->
    <header class="topbar">
      <a class="back-btn" href="/admin" id="back-btn">‹ 返回</a>
      <span class="brand">✎ 文章编辑器</span>
      <input class="title-field" id="title" maxlength="100" placeholder="请输入文章标题（5~100个字）">
      <span class="title-count" id="title-count">0/100</span>
      <div class="topbar-actions">
        <button class="sidebar-toggle" type="button" id="sidebar-toggle">⚙ 设置</button>
        <button class="btn ghost" type="button" id="save-draft">保存草稿</button>
        <button class="btn primary" type="button" id="publish">发布文章</button>
      </div>
    </header>

    <!-- 工具栏 -->
    <div class="toolbar" id="toolbar">
      <div class="mode-tabs" id="mode-tabs" title="切换编辑模式（内容会自动转换）">
        <button type="button" data-em="html" class="active">HTML</button>
        <button type="button" data-em="md">Markdown</button>
      </div>
      <span class="tool-sep"></span>
      <button class="tool" type="button" data-h="2" title="标题">H</button>
      <button class="tool bold" type="button" data-wrap="strong" title="加粗">B</button>
      <button class="tool italic" type="button" data-wrap="em" title="斜体">I</button>
      <button class="tool strike" type="button" data-wrap="s" title="删除线">S</button>
      <span class="tool-sep"></span>
      <button class="tool" type="button" data-list="ul" title="无序列表">• 列表</button>
      <button class="tool" type="button" data-list="ol" title="有序列表">1. 列表</button>
      <button class="tool" type="button" data-block="blockquote" title="引用">❝ 引用</button>
      <button class="tool" type="button" data-code title="代码块">&lt;/&gt; 代码</button>
      <button class="tool" type="button" data-link title="链接">🔗 链接</button>
      <button class="tool" type="button" data-table title="表格">▦ 表格</button>
      <button class="tool" type="button" data-task title="任务列表">☑ 任务</button>
      <button class="tool" type="button" data-math title="数学公式">Σ 公式</button>
      <span class="tool-sep"></span>
      <button class="tool" type="button" id="tool-image" title="上传图片插入正文">🖼 图片</button>
      <button class="tool" type="button" id="tool-doc" title="导入文档到正文">📄 导入文档</button>
      <input type="file" id="contentImageFile" accept="image/*" multiple hidden>
      <input type="file" id="docFile" accept=".md,.markdown,.txt,.docx,.pdf" hidden>

      <div class="view-tabs" id="view-tabs">
        <button type="button" data-mode="edit">编辑</button>
        <button type="button" data-mode="split" class="active">比对</button>
        <button type="button" data-mode="preview">预览</button>
      </div>
    </div>

    <!-- 主体 -->
    <div class="editor-body" id="editor-body">
      <div class="split mode-split" id="split">
        <div class="editor-pane">
          <textarea id="content" placeholder="在这里撰写正文（支持 HTML）。可使用上方工具栏快速插入标题、列表、代码块、图片等。"></textarea>
        </div>
        <div class="preview-pane">
          <div class="preview-inner">
            <h1 class="preview-title" id="preview-title"></h1>
            <div class="content" id="preview-content"><p class="preview-empty">正文预览会实时显示在这里。</p></div>
          </div>
        </div>
      </div>

      <!-- 侧边栏：其他功能 -->
      <aside class="sidebar" id="sidebar">
        <div class="sidebar-inner">
          <div class="side-group">
            <h3>文章摘要 <span class="req">*</span></h3>
            <textarea id="summary" placeholder="一句话概括这篇文章，会显示在列表卡片上"></textarea>
          </div>

          <div class="side-group">
            <h3>标签</h3>
            <p class="side-hint">用于前台分类筛选，可填多个。回车或逗号确认。</p>
            <div class="tag-input" id="tag-input">
              <span class="tag-chips" id="tag-chips"></span>
              <input id="tagField" type="text" placeholder="输入标签…" autocomplete="off">
            </div>
            <div class="tag-suggest" id="tag-suggest"><span class="label">快速添加：</span></div>
          </div>

          <div class="side-group">
            <h3>封面图片 <span class="req">*</span></h3>
            <label>链接
              <input id="coverImage" type="url" placeholder="粘贴外链，或在下方上传本地图片">
            </label>
            <label class="dropzone">
              <input id="coverFile" type="file" accept="image/*">
              <span class="dz-icon">⬆</span>
              <span>点击或拖拽上传封面（≤ 8MB）</span>
            </label>
            <div class="file-chips" id="coverFile-chips"></div>
            <button class="side-btn" type="button" id="upload-cover-button">↑ 上传封面</button>
            <span class="upload-status" id="cover-upload-status"></span>
            <div class="cover-preview-wrap" id="cover-preview-wrap">
              <img id="cover-preview" alt="封面预览">
              <button type="button" class="rm" id="cover-remove" aria-label="删除封面">×</button>
            </div>
          </div>

          <div class="side-group">
            <h3>GitHub 仓库链接</h3>
            <input id="repoUrl" type="url" placeholder="https://github.com/用户名/仓库">
          </div>

          <div class="side-group">
            <h3>视频</h3>
            <label>链接
              <input id="videoUrl" type="url" placeholder="mp4 / webm 直链，或可嵌入链接">
            </label>
            <label class="dropzone">
              <input id="videoFile" type="file" accept="video/*">
              <span class="dz-icon">⬆</span>
              <span>点击或拖拽上传本地视频</span>
            </label>
            <div class="file-chips" id="videoFile-chips"></div>
            <button class="side-btn" type="button" id="upload-video-button">↑ 上传视频</button>
            <span class="upload-status" id="upload-status"></span>
            <p class="side-hint">填写视频后，详情页会自动显示“项目演示视频”模块。</p>
          </div>

          <div class="side-group">
            <h3>导入文档</h3>
            <p class="side-hint">支持 .md / .markdown / .txt / .docx / .pdf，解析为正文并尝试填入标题/摘要（已填的不覆盖，≤ 15MB）。</p>
            <div class="file-chips" id="docFile-chips"></div>
            <button class="side-btn" type="button" id="import-doc-button">📄 选择并导入文档</button>
            <span class="upload-status" id="doc-import-status"></span>
          </div>

          <div class="side-group">
            <h3>文章设置</h3>
            <div class="flags">
              <label class="flag"><input type="checkbox" id="isPinned"> 置顶 <span class="hint">（前台优先展示）</span></label>
            </div>
            <p class="side-hint">「保存草稿」存为草稿（前台不可见）；「发布文章」会发布到前台。</p>
          </div>
        </div>
      </aside>
    </div>
  </div>

  <div class="toast" id="toast"></div>

  <div class="modal-overlay" id="replace-modal">
    <div class="modal" role="dialog" aria-modal="true">
      <h3>是否用识别结果替换？</h3>
      <p>文档中识别到下列内容，而对应字段已有内容。你想怎么处理？</p>
      <div id="replace-modal-body"></div>
      <div class="modal-actions">
        <button class="btn ghost" type="button" id="replace-keep">保留原内容</button>
        <button class="btn primary" type="button" id="replace-apply">用识别结果替换</button>
      </div>
    </div>
  </div>
</template>

<style>
:root {
      --bg: #eef2f7;
      --card: #ffffff;
      --ink: #18212f;
      --muted: #64748b;
      --line: #dbe3ef;
      --accent: #166534;
      --danger: #b91c1c;
      --topbar-h: 56px;
      --toolbar-h: 46px;
    }
    * { box-sizing: border-box; }
    html, body { height: 100%; }
    body {
      margin: 0;
      font-family: "Segoe UI", Arial, sans-serif;
      background: #f7f9fc;
      color: var(--ink);
      overflow: hidden;
    }
    button {
      font: inherit;
      cursor: pointer;
      border: none;
      background: none;
    }

    /* ===== 整体骨架：顶栏 / 工具栏 / 主体 ===== */
    .editor-shell {
      display: grid;
      grid-template-rows: var(--topbar-h) var(--toolbar-h) 1fr;
      height: 100vh;
    }

    /* ===== 顶栏 ===== */
    .topbar {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 0 18px;
      background: #fff;
      border-bottom: 1px solid var(--line);
      z-index: 20;
    }
    .topbar .brand {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-weight: 900;
      color: var(--accent);
      letter-spacing: 0.04em;
      white-space: nowrap;
    }
    .back-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      color: var(--muted);
      font-weight: 700;
      border: 1px solid var(--line);
      border-radius: 8px;
      padding: 6px 12px;
      text-decoration: none;
      transition: border-color 150ms ease, color 150ms ease;
    }
    .back-btn:hover { border-color: var(--accent); color: var(--accent); }
    .title-field {
      flex: 1;
      min-width: 0;
      border: none;
      outline: none;
      font-size: 1.2rem;
      font-weight: 700;
      padding: 8px 6px;
      background: transparent;
      color: var(--ink);
    }
    .title-field::placeholder { color: #b5c0cf; font-weight: 600; }
    .title-count {
      color: #aab4c2;
      font-size: 0.85rem;
      white-space: nowrap;
    }
    .topbar-actions {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .btn {
      border-radius: 999px;
      padding: 9px 18px;
      font-weight: 700;
      transition: transform 150ms ease, box-shadow 150ms ease, filter 150ms ease, background-color 150ms ease;
    }
    .btn:hover { transform: translateY(-1px); }
    .btn:active { transform: translateY(0) scale(0.97); }
    .btn.primary { background: #ff5b2c; color: #fff; }
    .btn.primary:hover { box-shadow: 0 8px 18px rgba(255, 91, 44, 0.35); }
    .btn.ghost { background: #eef2f7; color: var(--ink); }
    .btn.ghost:hover { background: #e2e8f0; }
    .sidebar-toggle {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: var(--muted);
      border: 1px solid var(--line);
      border-radius: 8px;
      padding: 7px 12px;
      font-weight: 700;
    }
    .sidebar-toggle:hover { border-color: var(--accent); color: var(--accent); }

    /* ===== 工具栏 ===== */
    .toolbar {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 0 14px;
      background: #fff;
      border-bottom: 1px solid var(--line);
      overflow-x: auto;
      white-space: nowrap;
    }
    .tool {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 32px;
      height: 30px;
      padding: 0 8px;
      border-radius: 7px;
      color: #3b475a;
      font-weight: 700;
      font-size: 0.92rem;
      transition: background-color 120ms ease, color 120ms ease;
    }
    .tool:hover { background: #eef2f7; color: var(--accent); }
    .tool.bold { font-weight: 900; }
    .tool.italic { font-style: italic; }
    .tool.strike { text-decoration: line-through; }
    .tool-sep {
      width: 1px;
      height: 20px;
      background: var(--line);
      margin: 0 6px;
      flex: 0 0 auto;
    }
    .view-tabs {
      margin-left: auto;
      display: inline-flex;
      gap: 4px;
      background: #f1f5f9;
      border-radius: 9px;
      padding: 3px;
      flex: 0 0 auto;
    }
    .view-tabs button {
      border-radius: 7px;
      padding: 5px 14px;
      font-weight: 700;
      font-size: 0.86rem;
      color: var(--muted);
    }
    .view-tabs button.active {
      background: #fff;
      color: var(--ink);
      box-shadow: 0 1px 4px rgba(15, 23, 42, 0.12);
    }
    .mode-tabs {
      display: inline-flex;
      gap: 4px;
      background: #e7f0ea;
      border-radius: 9px;
      padding: 3px;
      flex: 0 0 auto;
    }
    .mode-tabs button {
      border-radius: 7px;
      padding: 5px 14px;
      font-weight: 800;
      font-size: 0.86rem;
      color: var(--muted);
    }
    .mode-tabs button.active {
      background: #fff;
      color: var(--accent);
      box-shadow: 0 1px 4px rgba(15, 23, 42, 0.12);
    }

    /* ===== 主体：编辑区 + 侧边栏 ===== */
    .editor-body {
      display: grid;
      grid-template-columns: 1fr 360px;
      min-height: 0;
    }
    .editor-body.sidebar-hidden { grid-template-columns: 1fr 0; }

    .split {
      display: grid;
      grid-template-columns: 1fr 1fr;
      min-height: 0;
      overflow: hidden;
    }
    .split.mode-edit { grid-template-columns: 1fr 0; }
    .split.mode-preview { grid-template-columns: 0 1fr; }

    .editor-pane, .preview-pane {
      min-height: 0;
      overflow: auto;
      background: #fff;
    }
    .editor-pane { border-right: 1px solid var(--line); }
    .split.mode-edit .preview-pane,
    .split.mode-preview .editor-pane { display: none; }

    #content {
      width: 100%;
      height: 100%;
      border: none;
      outline: none;
      resize: none;
      padding: 22px 26px;
      font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace;
      font-size: 0.95rem;
      line-height: 1.8;
      color: #1f2937;
      background: #fff;
    }

    .preview-pane { background: #fbfdff; }
    .preview-inner { padding: 26px 30px 80px; max-width: 820px; margin: 0 auto; }
    .preview-title {
      font-size: 1.9rem;
      font-weight: 800;
      margin: 0 0 18px;
      line-height: 1.3;
    }
    .preview-title:empty::before {
      content: "文章标题预览";
      color: #c2ccd8;
    }
    .preview-empty { color: #9aa6b4; }

    /* 预览内容样式（与前台详情页保持一致） */
    .content { line-height: 1.85; color: #1f2933; word-wrap: break-word; }
    .content h1, .content h2, .content h3, .content h4 { line-height: 1.35; margin: 1.4em 0 0.6em; }
    .content h1 { font-size: 1.8rem; }
    .content h2 { font-size: 1.5rem; }
    .content h3 { font-size: 1.25rem; }
    .content p { margin: 0 0 16px; }
    .content a { color: var(--accent); }
    .content img { max-width: 100%; border-radius: 10px; margin: 10px 0; }
    .content ul, .content ol { padding-left: 22px; line-height: 1.85; }
    .content blockquote {
      margin: 16px 0;
      padding: 10px 16px;
      border-left: 4px solid var(--accent);
      background: #f1f5f0;
      color: #44504a;
      border-radius: 0 8px 8px 0;
    }
    .content pre {
      background: #0f172a;
      color: #e2e8f0;
      padding: 16px;
      border-radius: 10px;
      overflow: auto;
    }
    .content code {
      background: #eef2f7;
      padding: 2px 6px;
      border-radius: 6px;
      font-size: 0.9em;
    }
    .content pre code { background: none; padding: 0; color: inherit; }
    .content table { border-collapse: collapse; width: 100%; margin: 16px 0; }
    .content th, .content td { border: 1px solid var(--line); padding: 8px 12px; text-align: left; }
    /* 特殊语法样式 */
    .content ul.task-list { list-style: none; padding-left: 4px; }
    .content .task-list-item { list-style: none; }
    .content .task-list-item input { margin-right: 8px; vertical-align: middle; }
    .content mark { background: #fff3a3; padding: 0 3px; border-radius: 3px; }
    .content sup.footnote-ref a { text-decoration: none; color: var(--accent); }
    .content .footnotes { margin-top: 30px; font-size: 0.9em; color: var(--muted); }
    .content .footnotes hr { border: none; border-top: 1px solid var(--line); margin: 14px 0; }
    .content .footnote-backref { text-decoration: none; }
    .content .math-block { overflow-x: auto; text-align: center; }

    /* ===== 侧边栏 ===== */
    .sidebar {
      border-left: 1px solid var(--line);
      background: #fff;
      overflow: auto;
      min-width: 0;
    }
    .editor-body.sidebar-hidden .sidebar { display: none; }
    .sidebar-inner { padding: 18px 18px 60px; display: grid; gap: 18px; }
    .side-group {
      border: 1px solid var(--line);
      border-radius: 14px;
      padding: 14px;
      display: grid;
      gap: 10px;
    }
    .side-group > h3 {
      margin: 0;
      font-size: 0.95rem;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .side-group > h3 .req { color: var(--danger); }
    .side-hint { margin: 0; color: var(--muted); font-size: 0.82rem; line-height: 1.6; }
    .sidebar label { display: grid; gap: 6px; font-weight: 700; font-size: 0.88rem; }
    .sidebar input[type="url"],
    .sidebar input[type="text"],
    .sidebar textarea {
      width: 100%;
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 10px 12px;
      font: inherit;
      font-weight: 400;
      background: #fbfdff;
    }
    .sidebar textarea { min-height: 90px; resize: vertical; }
    .sidebar input:focus, .sidebar textarea:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(22, 101, 52, 0.12);
    }

    .tag-input {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 8px 10px;
      background: #fbfdff;
    }
    .tag-input:focus-within { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(22, 101, 52, 0.12); }
    .tag-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: #e7f0ea;
      color: var(--accent);
      border-radius: 999px;
      padding: 4px 6px 4px 10px;
      font-size: 0.8rem;
      font-weight: 700;
    }
    .tag-pill button { color: inherit; font-size: 1rem; line-height: 1; padding: 0 2px; }
    .tag-input input {
      flex: 1;
      min-width: 110px;
      border: none;
      outline: none;
      background: transparent;
      padding: 3px;
      font: inherit;
    }
    .tag-suggest { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
    .tag-suggest .label { color: var(--muted); font-size: 0.8rem; }
    .tag-suggest button {
      border: 1px dashed var(--line);
      color: var(--muted);
      border-radius: 999px;
      padding: 4px 10px;
      font-weight: 700;
      font-size: 0.78rem;
    }
    .tag-suggest button:hover { border-color: var(--accent); color: var(--accent); }

    .dropzone {
      position: relative;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px;
      border: 1.5px dashed #c7d2e0;
      border-radius: 10px;
      background: #fff;
      color: var(--muted);
      cursor: pointer;
      font-size: 0.84rem;
      transition: border-color 150ms ease, background-color 150ms ease;
    }
    .dropzone:hover, .dropzone.dragover { border-color: var(--accent); background: #f3f8ff; }
    .dropzone input[type="file"] { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
    .dz-icon { font-weight: 900; color: var(--accent); }
    .file-chips { display: flex; flex-wrap: wrap; gap: 8px; }
    .file-chips:empty { display: none; }
    .file-chip {
      position: relative;
      width: 100%;
      display: flex;
      align-items: center;
      gap: 8px;
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 6px 8px;
      background: #fff;
      font-size: 0.8rem;
    }
    .file-chip .ext {
      flex: 0 0 auto;
      font-weight: 800;
      color: #94a3b8;
      background: #f1f5f9;
      border-radius: 6px;
      padding: 4px 8px;
      font-size: 0.72rem;
    }
    .file-chip .nm { flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .file-chip .rm { color: var(--danger); font-size: 1.05rem; line-height: 1; padding: 0 4px; }
    .side-btn {
      border: 1.5px solid var(--accent);
      color: var(--accent);
      background: #fff;
      border-radius: 999px;
      padding: 8px 14px;
      font-weight: 700;
      font-size: 0.84rem;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      justify-self: start;
      transition: background-color 150ms ease, color 150ms ease;
    }
    .side-btn:hover { background: var(--accent); color: #fff; }
    .upload-status { color: var(--muted); font-size: 0.8rem; line-height: 1.6; }
    .cover-preview-wrap { position: relative; display: none; }
    .cover-preview-wrap.show { display: block; }
    .cover-preview-wrap img { width: 100%; border-radius: 10px; border: 1px solid var(--line); display: block; }
    .cover-preview-wrap .rm {
      position: absolute; top: 6px; right: 6px;
      width: 26px; height: 26px; border-radius: 50%;
      background: rgba(17, 24, 39, 0.62); color: #fff; font-size: 16px;
      display: inline-flex; align-items: center; justify-content: center;
      border: 1px solid #fff;
    }
    .cover-preview-wrap .rm:hover { background: var(--danger); }
    .flags { display: grid; gap: 12px; }
    .flag { display: flex; align-items: center; gap: 8px; font-weight: 700; cursor: pointer; }
    .flag input { width: 18px; height: 18px; accent-color: var(--accent); }
    .flag .hint { font-weight: 400; color: var(--muted); font-size: 0.8rem; }

    /* ===== 顶部提示条 ===== */
    .toast {
      position: fixed;
      top: 14px;
      left: 50%;
      transform: translateX(-50%) translateY(-20px);
      background: #18212f;
      color: #fff;
      padding: 10px 20px;
      border-radius: 999px;
      font-weight: 700;
      font-size: 0.9rem;
      box-shadow: 0 12px 30px rgba(15, 23, 42, 0.28);
      opacity: 0;
      pointer-events: none;
      transition: opacity 220ms ease, transform 220ms ease;
      z-index: 80;
    }
    .toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
    .toast.error { background: var(--danger); }
    .toast.ok { background: var(--accent); }

    /* ===== 替换确认弹窗 ===== */
    .modal-overlay {
      position: fixed; inset: 0;
      background: rgba(15, 23, 42, 0.45);
      display: none; align-items: center; justify-content: center;
      padding: 20px; z-index: 90;
    }
    .modal-overlay.open { display: flex; }
    .modal {
      background: #fff; border-radius: 16px; max-width: 460px; width: 100%;
      padding: 22px; box-shadow: 0 30px 60px rgba(15, 23, 42, 0.3);
    }
    .modal h3 { margin: 0 0 10px; }
    .modal-row { margin: 12px 0; font-size: 0.9rem; line-height: 1.6; padding: 10px 12px; background: #f6f8fb; border-radius: 10px; }
    .modal-detected { color: var(--accent); word-break: break-word; }
    .modal-actions { display: flex; gap: 10px; justify-content: flex-end; margin-top: 16px; }
    .modal-actions .btn { padding: 9px 16px; }

    .loading-screen {
      position: fixed; inset: 0; background: #f7f9fc;
      display: flex; align-items: center; justify-content: center;
      color: var(--muted); font-weight: 700; z-index: 100;
    }

    @media (max-width: 900px) {
      body { overflow: auto; }
      .editor-shell { height: auto; min-height: 100vh; grid-template-rows: auto auto auto; }
      .editor-body { grid-template-columns: 1fr; }
      .editor-body.sidebar-hidden { grid-template-columns: 1fr; }
      .split { grid-template-columns: 1fr; }
      .split.mode-split { grid-template-rows: 360px 360px; grid-template-columns: 1fr; }
      .editor-pane { border-right: none; border-bottom: 1px solid var(--line); }
      .editor-pane, .preview-pane { height: 360px; }
      .sidebar { border-left: none; border-top: 1px solid var(--line); }
      #content { height: 360px; }
    }
</style>
