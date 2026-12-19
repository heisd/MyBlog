<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { adminApi, verifyAdmin, signOut } from "../lib/admin-api.js";
import ThemeSelect from "../components/ThemeSelect.vue";
import "../styles/admin.css";

const session = ref(null);
const sessionError = ref("");
const tab = ref("projects");
const lists = reactive({ projects: null, visitors: null });
const errors = reactive({ projects: "", visitors: "" });
const pending = ref(false);
const notice = ref("");
const failed = ref(false);
const search = reactive({ projects: "", visitors: "" });
const filter = reactive({ projects: "", visitors: "" });
const tag = ref("");
const email = ref("");
const months = ref(1);
const projects = computed(() => tab.value === "projects");
const tags = computed(() => [...new Set((lists.projects || []).flatMap(p => p.tags || []))].sort());
const choices = computed(() => projects.value
  ? { published: "已发布", draft: "草稿", pinned: "已置顶" }
  : { member: "会员", ordinary: "普通用户", pending: "待认领" });
const rows = computed(() => {
  const q = search[tab.value].trim().toLowerCase();
  const status = filter[tab.value];
  return (lists[tab.value] || []).filter(row => {
    if (projects.value) {
      if (status === "pinned" ? !row.pinned : status && (row.status || "published") !== status) return false;
      if (tag.value && !row.tags?.includes(tag.value)) return false;
      return [row.title, row.summary, ...(row.tags || [])].some(text => (text || "").toLowerCase().includes(q));
    }
    const kind = row.pending ? "pending" : row.member ? "member" : "ordinary";
    return (!status || kind === status) && row.email.toLowerCase().includes(q);
  });
});

async function init() {
  sessionError.value = "";
  try {
    session.value = await verifyAdmin();
    load("projects");
    load("visitors");
  } catch (e) { sessionError.value = e.message; }
}
onMounted(init);

async function load(kind) {
  errors[kind] = "";
  try {
    const data = await adminApi("/api/admin/" + kind);
    if (!Array.isArray(data)) throw new Error("列表暂时不可用。");
    lists[kind] = data;
    if (kind === "projects" && !tags.value.includes(tag.value)) tag.value = "";
  } catch (e) { errors[kind] = e.message; }
}

function select(kind) {
  tab.value = kind;
  notice.value = "";
}

async function update(kind, id, body, success) {
  if (pending.value) return;
  pending.value = true;
  failed.value = false;
  notice.value = "正在保存…";
  try {
    const path = kind === "projects" ? "/api/projects/" : "/api/admin/visitors/";
    await adminApi(path + encodeURIComponent(id), body ? "PATCH" : "DELETE", body);
    notice.value = success;
    await load(kind);
    return true;
  } catch (e) {
    failed.value = true;
    notice.value = e.message;
  } finally { pending.value = false; }
}

function remove(row) {
  const label = projects.value ? "项目「" + row.title + "」" : "账号「" + row.email + "」及其会员资格";
  if (confirm("确定永久删除" + label + "吗？此操作无法撤销。")) {
    update(tab.value, projects.value ? row.id : row.email, null, "已删除" + label + "。");
  }
}

async function grant() {
  const target = email.value.trim().toLowerCase();
  if (await update("visitors", target, { extendMonths: months.value }, "已为 " + target + " 开通或续费 " + months.value + " 个月会员。")) email.value = "";
}

function revoke(row) {
  if (confirm("取消 " + row.email + " 的会员资格？账号将保留。")) {
    update("visitors", row.email, { revoke: true }, "已取消会员资格。");
  }
}

function date(value) {
  return value ? new Date(value).toLocaleDateString("zh-CN") : "—";
}

function logout() {
  adminApi("/api/auth/logout", "POST").catch(() => {});
  signOut();
}
</script>

<template>
  <main class="admin-shell">
    <header class="admin-bar">
      <a href="/" class="admin-brand">HEISD.STARK</a>
      <ThemeSelect />
      <a href="/projects">前台项目 ↗</a>
      <button v-if="session" id="logout-button" @click="logout">退出后台</button>
    </header>
    <div v-if="!session" class="admin-surface admin-state" role="status">
      {{ sessionError || "正在验证管理员身份…" }}
      <template v-if="sessionError"><button @click="init">重试</button> <a href="/admin-login">管理员登录</a></template>
    </div>
    <template v-else>
      <div class="admin-title">
        <div><span class="admin-caption">管理后台 · {{ session.username }}</span>
          <h1>{{ projects ? "项目管理" : "会员管理" }}</h1></div>
        <a v-if="projects" class="primary" href="/editor">＋ 新建项目</a>
      </div>
      <nav class="admin-tabs" aria-label="管理内容">
        <button v-for="(label, kind) in { projects: '项目', visitors: '用户与会员' }" :key="kind"
          :aria-pressed="tab === kind" :disabled="pending" @click="select(kind)">
          {{ label }} <b>{{ lists[kind]?.length ?? "—" }}</b>
        </button>
      </nav>
      <form v-if="!projects" class="admin-surface admin-grant" @submit.prevent="grant">
        <strong>开通或续费会员</strong>
        <input v-model="email" id="visitor-add-email" aria-label="已注册邮箱" type="email" placeholder="输入已注册邮箱" required :disabled="pending">
        <select v-model="months" aria-label="会员期限" :disabled="pending">
          <option v-for="n in [1,3,6,12]" :key="n" :value="n">{{ n }} 个月</option>
        </select>
        <button class="primary" :disabled="pending">确认开通</button>
      </form>
      <div class="admin-tools">
        <input v-model="search[tab]" type="search" :placeholder="projects ? '搜索标题、摘要或标签' : '搜索用户邮箱'" :aria-label="projects ? '搜索项目' : '搜索用户'">
        <select v-model="filter[tab]" aria-label="状态筛选">
          <option value="">全部状态</option>
          <option v-for="(label, value) in choices" :key="value" :value="value">{{ label }}</option>
        </select>
        <select v-if="projects && tags.length" v-model="tag" aria-label="标签筛选">
          <option value="">全部标签</option>
          <option v-for="value in tags" :key="value">{{ value }}</option>
        </select>
      </div>
      <p v-if="notice" id="message" :role="failed ? 'alert' : 'status'" class="admin-notice">{{ notice }}</p>
      <section class="admin-surface" :id="projects ? 'project-list' : 'visitor-list'">
        <div v-if="errors[tab]" class="admin-state" role="alert">{{ errors[tab] }} <button @click="load(tab)">重新加载</button></div>
        <div v-else-if="!lists[tab]" class="admin-state" role="status">正在加载…</div>
        <div v-else-if="!rows.length" class="admin-state">{{ lists[tab].length ? "没有匹配的结果，请调整搜索或筛选条件。" : projects ? "还没有项目。" : "还没有注册用户。" }}</div>
        <article v-for="row in errors[tab] ? [] : rows" :key="row.id || row.email" class="admin-row">
          <template v-if="projects">
            <div class="admin-info">
              <div class="admin-meta">
                <span class="admin-badge" :class="{ muted: row.status === 'draft' }">{{ row.status === "draft" ? "草稿" : "已发布" }}</span>
                <strong v-if="row.pinned">置顶</strong>
                <time>{{ row.date }}</time><span v-if="row.videoUrl">含视频</span>
              </div>
              <h2><a :href="'/project/' + encodeURIComponent(row.id)">{{ row.title }}</a></h2>
              <p v-if="row.summary">{{ row.summary }}</p>
              <div v-if="row.tags?.length" class="admin-tags">
                <button v-for="t in row.tags" :key="t" @click="tag = tag === t ? '' : t"># {{ t }}</button>
              </div>
            </div>
            <div class="admin-actions">
              <a :href="'/editor?id=' + encodeURIComponent(row.id)">编辑</a>
              <button :disabled="pending" @click="update(tab, row.id, { pinned: !row.pinned }, row.pinned ? '已取消置顶。' : '已置顶。')">{{ row.pinned ? "取消置顶" : "置顶" }}</button>
              <button :disabled="pending" @click="update(tab, row.id, { status: row.status === 'draft' ? 'published' : 'draft' }, row.status === 'draft' ? '已发布。' : '已转为草稿。')">{{ row.status === "draft" ? "发布" : "转草稿" }}</button>
              <button class="danger" :disabled="pending" @click="remove(row)">删除</button>
            </div>
          </template>
          <template v-else>
            <div class="admin-info">
              <div class="admin-meta">
                <span class="admin-badge" :class="{ muted: !row.member }">{{ row.pending ? "待认领" : row.member ? "会员" : "普通用户" }}</span>
                <span v-if="row.memberUntil">会员到期 {{ date(row.memberUntil) }}</span>
              </div>
              <h2>{{ row.email }}</h2>
              <p>{{ row.pending ? "尚未完成邮箱注册" : "注册于 " + date(row.createdAt) }}</p>
            </div>
            <div class="admin-actions">
              <button v-if="!row.pending" :disabled="pending" @click="update(tab, row.email, { extendMonths: 1 }, '会员期限已增加 1 个月。')">＋1 个月</button>
              <button v-if="row.member" :disabled="pending" @click="revoke(row)">取消会员</button>
              <button class="danger" :disabled="pending" @click="remove(row)">删除账号</button>
            </div>
          </template>
        </article>
      </section>
    </template>
  </main>
</template>
