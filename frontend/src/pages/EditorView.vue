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
body:has(.editor-shell) {
  margin: 0;
  height: 100dvh;
  font-family: var(--font-body);
  background: var(--bg);
  color: var(--ink);
  overflow: hidden;
}

.editor-shell {
  --topbar-h: 58px;
  --toolbar-h: 48px;
  display: grid;
  grid-template-rows: var(--topbar-h) var(--toolbar-h) 1fr;
  height: 100dvh;
  background: var(--bg);
  color: var(--ink);
}

.editor-shell button,
#replace-modal button {
  font: inherit;
  cursor: pointer;
  border: none;
  background: none;
}

/* ===== 顶栏 ===== */
.editor-shell .topbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 max(18px, env(safe-area-inset-right)) 0 max(18px, env(safe-area-inset-left));
  background: var(--glass-popover);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  border-bottom: 1px solid var(--line);
  z-index: 20;
}

.editor-shell .topbar .brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-weight: 800;
  color: var(--accent-dark);
  letter-spacing: 0.04em;
  white-space: nowrap;
}

.editor-shell .back-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 36px;
  color: var(--muted);
  font-weight: 650;
  border: 1px solid var(--line);
  border-radius: var(--radius-pill, 999px);
  padding: 5px 14px;
  text-decoration: none;
  background: var(--card);
  transition: border-color 150ms var(--ease-apple), color 150ms var(--ease-apple);
}

.editor-shell .back-btn:hover { border-color: var(--accent); color: var(--accent-dark); }

.editor-shell .title-field {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  font-size: 1.15rem;
  font-weight: 700;
  padding: 8px 6px;
  background: transparent;
  color: var(--ink);
}

.editor-shell .title-field::placeholder { color: var(--muted); opacity: 0.65; font-weight: 500; }

.editor-shell .title-count {
  color: var(--muted);
  font-size: 0.84rem;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.editor-shell .topbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.editor-shell .btn,
#replace-modal .btn {
  min-height: 38px;
  border-radius: var(--radius-pill, 999px);
  padding: 7px 18px;
  font-weight: 700;
  font-size: 0.9rem;
  transition: transform 150ms var(--ease-apple), box-shadow 150ms var(--ease-apple), background-color 150ms var(--ease-apple);
}

.editor-shell .btn:hover,
#replace-modal .btn:hover { transform: translateY(-1px); }
.editor-shell .btn:active,
#replace-modal .btn:active { transform: scale(0.98); }

.editor-shell .btn.primary,
#replace-modal .btn.primary {
  background: var(--accent-btn);
  color: #fff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2), var(--shadow-sm);
}

.editor-shell .btn.primary:hover,
#replace-modal .btn.primary:hover { background: var(--accent-dark); }

.editor-shell .btn.ghost,
#replace-modal .btn.ghost {
  background: var(--glass-tint);
  color: var(--ink);
  border: 1px solid var(--line);
}

.editor-shell .btn.ghost:hover,
#replace-modal .btn.ghost:hover { background: var(--glass-tint-hover); }

.editor-shell .sidebar-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  color: var(--muted);
  border: 1px solid var(--line);
  border-radius: var(--radius-pill, 999px);
  padding: 5px 12px;
  background: var(--card);
  font-weight: 650;
  font-size: 0.88rem;
}

.editor-shell .sidebar-toggle:hover { border-color: var(--accent); color: var(--accent-dark); }

/* ===== 工具栏 ===== */
.editor-shell .toolbar {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 0 14px;
  background: var(--card);
  border-bottom: 1px solid var(--line);
  overflow-x: auto;
  white-space: nowrap;
}

.editor-shell .tool {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 32px;
  height: 32px;
  padding: 0 9px;
  border-radius: 8px;
  color: var(--muted);
  font-weight: 650;
  font-size: 0.88rem;
  transition: background-color 120ms var(--ease-apple), color 120ms var(--ease-apple);
}

.editor-shell .tool:hover { background: var(--glass-tint); color: var(--accent-dark); }
.editor-shell .tool.bold { font-weight: 900; }
.editor-shell .tool.italic { font-style: italic; }
.editor-shell .tool.strike { text-decoration: line-through; }

.editor-shell .tool-sep {
  width: 1px;
  height: 18px;
  background: var(--line);
  margin: 0 6px;
  flex: 0 0 auto;
}

.editor-shell .view-tabs,
.editor-shell .mode-tabs {
  display: inline-flex;
  gap: 3px;
  background: color-mix(in srgb, var(--ink) 6%, transparent);
  border-radius: 10px;
  padding: 3px;
  flex: 0 0 auto;
}

.editor-shell .view-tabs { margin-left: auto; }

.editor-shell .view-tabs button,
.editor-shell .mode-tabs button {
  border-radius: 7px;
  padding: 5px 12px;
  font-weight: 700;
  font-size: 0.84rem;
  color: var(--muted);
}

.editor-shell .view-tabs button.active,
.editor-shell .mode-tabs button.active {
  background: var(--card);
  color: var(--ink);
  box-shadow: var(--shadow-sm);
}

/* ===== 主体：编辑区 + macOS 风格检查器侧边栏 ===== */
.editor-shell .editor-body {
  display: grid;
  grid-template-columns: 1fr 360px;
  min-height: 0;
}

.editor-shell .editor-body.sidebar-hidden { grid-template-columns: 1fr 0; }

.editor-shell .split {
  display: grid;
  grid-template-columns: 1fr 1fr;
  min-height: 0;
  overflow: hidden;
}

.editor-shell .split.mode-edit { grid-template-columns: 1fr 0; }
.editor-shell .split.mode-preview { grid-template-columns: 0 1fr; }

.editor-shell .editor-pane,
.editor-shell .preview-pane {
  min-height: 0;
  overflow: auto;
  background: var(--card);
}

.editor-shell .editor-pane { border-right: 1px solid var(--line); }
.editor-shell .split.mode-edit .preview-pane,
.editor-shell .split.mode-preview .editor-pane { display: none; }

.editor-shell #content {
  width: 100%;
  height: 100%;
  border: none;
  outline: none;
  resize: none;
  padding: 24px 28px;
  font-family: var(--mono);
  font-size: 0.94rem;
  line-height: 1.8;
  color: var(--ink);
  background: var(--card);
}

.editor-shell .preview-pane { background: color-mix(in srgb, var(--bg) 45%, var(--card)); }
.editor-shell .preview-inner { padding: 28px 32px 80px; max-width: 820px; margin: 0 auto; }

.editor-shell .preview-title {
  font-size: 1.9rem;
  font-weight: 800;
  margin: 0 0 18px;
  line-height: 1.28;
  color: var(--ink);
}

.editor-shell .preview-title:empty::before { content: "文章标题预览"; color: var(--muted); opacity: 0.55; }
.editor-shell .preview-empty { color: var(--muted); opacity: 0.7; }

.editor-shell .content { line-height: 1.88; color: var(--ink); word-wrap: break-word; }
.editor-shell .content h1,
.editor-shell .content h2,
.editor-shell .content h3,
.editor-shell .content h4 { line-height: 1.35; margin: 1.4em 0 0.6em; }
.editor-shell .content h1 { font-size: 1.8rem; }
.editor-shell .content h2 { font-size: 1.5rem; }
.editor-shell .content h3 { font-size: 1.25rem; }
.editor-shell .content p { margin: 0 0 16px; }
.editor-shell .content a { color: var(--accent-dark); }
.editor-shell .content img { max-width: 100%; border-radius: 12px; margin: 10px 0; }
.editor-shell .content ul,
.editor-shell .content ol { padding-left: 22px; line-height: 1.85; }
.editor-shell .content blockquote {
  margin: 16px 0;
  padding: 10px 16px;
  border-left: 3px solid var(--accent);
  background: var(--glass-tint);
  color: var(--muted);
  border-radius: 0 10px 10px 0;
}
.editor-shell .content pre {
  background: #1e1d1b;
  color: #f4f0e8;
  padding: 16px;
  border-radius: 12px;
  overflow: auto;
}
.editor-shell .content code {
  background: var(--glass-tint);
  padding: 2px 6px;
  border-radius: 6px;
  font-family: var(--mono);
  font-size: 0.9em;
}
.editor-shell .content pre code { background: none; padding: 0; color: inherit; }
.editor-shell .content table { border-collapse: collapse; width: 100%; margin: 16px 0; }
.editor-shell .content th,
.editor-shell .content td { border: 1px solid var(--line); padding: 8px 12px; text-align: left; }
.editor-shell .content ul.task-list { list-style: none; padding-left: 4px; }
.editor-shell .content .task-list-item { list-style: none; }
.editor-shell .content .task-list-item input { margin-right: 8px; vertical-align: middle; }
.editor-shell .content mark { background: #fff3a3; color: #1d1c1a; padding: 0 3px; border-radius: 3px; }
.editor-shell .content sup.footnote-ref a { text-decoration: none; color: var(--accent-dark); }
.editor-shell .content .footnotes { margin-top: 30px; font-size: 0.9em; color: var(--muted); }
.editor-shell .content .footnotes hr { border: none; border-top: 1px solid var(--line); margin: 14px 0; }
.editor-shell .content .footnote-backref { text-decoration: none; }
.editor-shell .content .math-block { overflow-x: auto; text-align: center; }

/* ===== 侧边检查器 ===== */
.editor-shell .sidebar {
  border-left: 1px solid var(--line);
  background: var(--glass-bg);
  overflow: auto;
  min-width: 0;
}

.editor-shell .editor-body.sidebar-hidden .sidebar { display: none; }
.editor-shell .sidebar-inner { padding: 18px 18px 60px; display: grid; gap: 16px; }

.editor-shell .side-group {
  border: 1px solid var(--line);
  background: var(--card);
  border-radius: var(--radius-md, 14px);
  padding: 14px;
  display: grid;
  gap: 10px;
}

.editor-shell .side-group > h3 {
  margin: 0;
  font-size: 0.94rem;
  display: flex;
  align-items: center;
  gap: 6px;
}

.editor-shell .side-group > h3 .req { color: var(--danger); }
.editor-shell .side-hint { margin: 0; color: var(--muted); font-size: 0.82rem; line-height: 1.6; }
.editor-shell .sidebar label { display: grid; gap: 6px; font-weight: 650; font-size: 0.88rem; }

.editor-shell .sidebar input[type="url"],
.editor-shell .sidebar input[type="text"],
.editor-shell .sidebar textarea {
  width: 100%;
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 10px 12px;
  font: inherit;
  font-weight: 400;
  background: var(--bg);
  color: var(--ink);
}

.editor-shell .sidebar textarea { min-height: 90px; resize: vertical; }
.editor-shell .sidebar input:focus,
.editor-shell .sidebar textarea:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: var(--focus-ring);
}

.editor-shell .tag-input {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 8px 10px;
  background: var(--bg);
}

.editor-shell .tag-input:focus-within { border-color: var(--accent); box-shadow: var(--focus-ring); }

.editor-shell .tag-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: var(--glass-tint);
  color: var(--accent-dark);
  border-radius: var(--radius-pill, 999px);
  padding: 4px 6px 4px 10px;
  font-size: 0.8rem;
  font-weight: 700;
}

.editor-shell .tag-pill button { color: inherit; font-size: 1rem; line-height: 1; padding: 0 2px; }
.editor-shell .tag-input input {
  flex: 1;
  min-width: 110px;
  border: none;
  outline: none;
  background: transparent;
  color: var(--ink);
  padding: 3px;
  font: inherit;
}

.editor-shell .tag-suggest { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.editor-shell .tag-suggest .label { color: var(--muted); font-size: 0.8rem; }
.editor-shell .tag-suggest button {
  border: 1px dashed var(--line-strong);
  color: var(--muted);
  border-radius: var(--radius-pill, 999px);
  padding: 4px 10px;
  font-weight: 650;
  font-size: 0.78rem;
}
.editor-shell .tag-suggest button:hover { border-color: var(--accent); color: var(--accent-dark); }

.editor-shell .dropzone {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  border: 1.5px dashed var(--line-strong);
  border-radius: 10px;
  background: var(--bg);
  color: var(--muted);
  cursor: pointer;
  font-size: 0.84rem;
  transition: border-color 150ms var(--ease-apple), background-color 150ms var(--ease-apple);
}

.editor-shell .dropzone:hover,
.editor-shell .dropzone.dragover { border-color: var(--accent); background: var(--glass-tint); }
.editor-shell .dropzone input[type="file"] { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
.editor-shell .dz-icon { font-weight: 900; color: var(--accent-dark); }
.editor-shell .file-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.editor-shell .file-chips:empty { display: none; }

.editor-shell .file-chip {
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 6px 8px;
  background: var(--bg);
  font-size: 0.8rem;
}

.editor-shell .file-chip .ext {
  flex: 0 0 auto;
  font-weight: 800;
  color: var(--muted);
  background: var(--glass-tint);
  border-radius: 6px;
  padding: 4px 8px;
  font-size: 0.72rem;
}

.editor-shell .file-chip .nm { flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.editor-shell .file-chip .rm { color: var(--danger); font-size: 1.05rem; line-height: 1; padding: 0 4px; }

.editor-shell .side-btn {
  border: 1px solid var(--accent);
  color: var(--accent-dark);
  background: var(--card);
  border-radius: var(--radius-pill, 999px);
  padding: 8px 14px;
  font-weight: 700;
  font-size: 0.84rem;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  justify-self: start;
  transition: background-color 150ms var(--ease-apple), color 150ms var(--ease-apple);
}

.editor-shell .side-btn:hover { background: var(--accent-btn); color: #fff; border-color: var(--accent-btn); }
.editor-shell .upload-status { color: var(--muted); font-size: 0.8rem; line-height: 1.6; }
.editor-shell .cover-preview-wrap { position: relative; display: none; }
.editor-shell .cover-preview-wrap.show { display: block; }
.editor-shell .cover-preview-wrap img { width: 100%; border-radius: 10px; border: 1px solid var(--line); display: block; }
.editor-shell .cover-preview-wrap .rm {
  position: absolute; top: 6px; right: 6px;
  width: 26px; height: 26px; border-radius: 50%;
  background: rgba(17, 24, 39, 0.7); color: #fff; font-size: 16px;
  display: inline-flex; align-items: center; justify-content: center;
  border: 1px solid rgba(255, 255, 255, 0.7);
}
.editor-shell .cover-preview-wrap .rm:hover { background: var(--danger); }
.editor-shell .flags { display: grid; gap: 12px; }
.editor-shell .flag { display: flex; align-items: center; gap: 8px; font-weight: 650; cursor: pointer; }
.editor-shell .flag input { width: 18px; height: 18px; accent-color: var(--accent); }
.editor-shell .flag .hint { font-weight: 400; color: var(--muted); font-size: 0.8rem; }

/* ===== 顶部提示条 ===== */
#toast.toast {
  position: fixed;
  top: max(14px, env(safe-area-inset-top));
  left: 50%;
  transform: translateX(-50%) translateY(-20px);
  background: var(--ink);
  color: var(--card);
  padding: 10px 20px;
  border-radius: var(--radius-pill, 999px);
  font-weight: 700;
  font-size: 0.9rem;
  box-shadow: var(--shadow-lg);
  opacity: 0;
  pointer-events: none;
  transition: opacity 220ms var(--ease-apple), transform 220ms var(--ease-apple);
  z-index: 80;
}

#toast.toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
#toast.toast.error { background: var(--danger); color: #fff; }
#toast.toast.ok { background: var(--accent-btn); color: #fff; }

/* ===== 替换确认弹窗 ===== */
#replace-modal.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.42);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: none;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 90;
}

#replace-modal.modal-overlay.open { display: flex; }

#replace-modal .modal {
  background: var(--glass-popover);
  border: 1px solid var(--line);
  border-radius: var(--radius-xl, 24px);
  max-width: 460px;
  width: 100%;
  padding: 24px;
  color: var(--ink);
  box-shadow: var(--glass-highlight), var(--shadow-lg);
}

#replace-modal .modal h3 { margin: 0 0 10px; }
#replace-modal .modal-row { margin: 12px 0; font-size: 0.9rem; line-height: 1.6; padding: 10px 12px; background: var(--bg); border-radius: 10px; }
#replace-modal .modal-detected { color: var(--accent-dark); word-break: break-word; }
#replace-modal .modal-actions { display: flex; gap: 10px; justify-content: flex-end; margin-top: 16px; }

#loading-screen.loading-screen {
  position: fixed;
  inset: 0;
  background: var(--bg);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--muted);
  font-weight: 700;
  z-index: 100;
}

@media (max-width: 900px) {
  body:has(.editor-shell) { overflow: auto; }
  .editor-shell { height: auto; min-height: 100dvh; grid-template-rows: auto auto auto; }
  .editor-shell .editor-body,
  .editor-shell .editor-body.sidebar-hidden,
  .editor-shell .split { grid-template-columns: 1fr; }
  .editor-shell .split.mode-split { grid-template-rows: 360px 360px; grid-template-columns: 1fr; }
  .editor-shell .editor-pane { border-right: none; border-bottom: 1px solid var(--line); }
  .editor-shell .editor-pane,
  .editor-shell .preview-pane { height: 360px; }
  .editor-shell .sidebar { border-left: none; border-top: 1px solid var(--line); }
  .editor-shell #content { height: 360px; }
}
</style>
