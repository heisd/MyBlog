<script setup>
import { computed, onMounted, onBeforeUnmount, reactive, ref } from "vue";
import { adminApi, verifyAdmin, signOut } from "../lib/admin-api.js";
import { matchesStatus, renewalDate } from "../lib/admin-overview.js";
import ThemeSelect from "../components/ThemeSelect.vue";
import "../styles/admin.css";

const session = ref(null);
const sessionError = ref("");
const decisions = { pending: "待审核", returned: "已退回草稿", dismissed: "已驳回" };
const sections = {
  reports: { title: "举报审核", search: "搜索标题、作者或举报理由", choices: decisions },
  events: { title: "操作日志", search: "搜索操作或对象" },
  projects: { title: "项目管理", search: "搜索标题、摘要或标签", choices: { published: "已发布", draft: "草稿", pinned: "已置顶" } },
  visitors: { title: "会员管理", search: "搜索用户名或邮箱", choices: { banned: "已封禁", member: "有效会员", expiring: "7 天内到期", expired: "已到期", ordinary: "非会员", pending: "待认领" } },
  discussions: { title: "论坛讨论", search: "搜索帖子标题或作者", choices: { pinned: "已置顶", unanswered: "待回复", answered: "已有回复" } },
};
const tab = ref("projects");
const now = ref(Date.now());
const loading = reactive({});
const page = ref(1);
const pageSize = 12;
const fields = initial => reactive(Object.fromEntries(Object.keys(sections).map(key => [key, initial])));
const lists = fields(null);
const errors = fields("");
const pending = ref(false);
const notice = ref("");
const failed = ref(false);
const search = fields("");
const filter = fields("");
const tag = ref("");
const email = ref("");
const months = ref(1);
const projects = computed(() => tab.value === "projects");
const tags = computed(() => [...new Set((lists.projects || []).flatMap(p => p.tags || []))].sort());
const overview = computed(() => [
  ["projects", "draft", "项目草稿"],
  ["visitors", "member", "有效会员"],
  ["visitors", "expiring", "7 天内到期"],
  ["discussions", "unanswered", "待回复帖子"],
].map(([kind, status, label]) => ({
  kind, status, label,
  count: errors[kind] ? null : lists[kind]?.filter(row => matchesStatus(kind, row, status, now.value)).length,
})));
const recipient = computed(() => lists.visitors?.find(v => v.email.toLowerCase() === email.value.trim().toLowerCase()));
const rows = computed(() => {
  const kind = tab.value;
  const q = search[kind].trim().toLowerCase();
  const status = filter[kind];
  const result = (lists[kind] || []).filter(row => {
    if (!matchesStatus(kind, row, status, now.value)) return false;
    if (projects.value && tag.value && !row.tags?.includes(tag.value)) return false;
    const fields = projects.value ? [row.title, row.summary, ...(row.tags || [])]
      : kind === "events" ? [row.action, row.target]
      : kind === "reports" ? [row.reason, row.forum_posts?.title, row.forum_posts?.author_username]
      : kind === "visitors" ? [row.email, row.username] : [row.title, row.author];
    return fields.some(text => text?.toLowerCase().includes(q));
  });
  if (status === "expiring") result.sort((a,b) => Date.parse(a.memberUntil) - Date.parse(b.memberUntil));
  return result;
});
const pages = computed(() => Math.ceil(rows.value.length / pageSize));
const visible = computed(() => rows.value.slice((page.value - 1) * pageSize, page.value * pageSize));
function focusList(kind, status = "") {
  select(kind);
  search[kind] = "";
  filter[kind] = status;
  if (kind === "projects") tag.value = "";
}
function goPage(number) {
  page.value = number;
  document.querySelector(".admin-tools").scrollIntoView({ block: "start" });
}

async function init() {
  sessionError.value = "";
  try {
    session.value = await verifyAdmin();
    ["projects", "visitors", "discussions", "reports"].forEach(load);
  } catch (e) { sessionError.value = e.message; }
}
onMounted(init);
const clock = setInterval(() => { now.value = Date.now(); }, 60000);
onBeforeUnmount(() => clearInterval(clock));

async function load(kind) {
  if (loading[kind]) return;
  loading[kind] = true;
  errors[kind] = "";
  try {
    const data = await adminApi("/api/admin/" + kind);
    if (!Array.isArray(data)) throw new Error("列表暂时不可用。");
    lists[kind] = data;
    now.value = Date.now();
    if (kind === "projects" && !tags.value.includes(tag.value)) tag.value = "";
    if (kind === tab.value) page.value = Math.min(page.value, pages.value || 1);
  } catch (e) {
    lists[kind] = null;
    errors[kind] = e.message;
  } finally { loading[kind] = false; }
}

function select(kind) {
  page.value = 1;
  tab.value = kind;
  if (kind === "events" || kind === "reports") load(kind);
  notice.value = "";
}

async function update(kind, id, body, success, suffix = "") {
  if (pending.value || loading[kind]) return;
  pending.value = true;
  failed.value = false;
  notice.value = "正在保存…";
  try {
    const path = kind === "projects" ? "/api/projects/" : "/api/admin/" + kind + "/";
    await adminApi(path + encodeURIComponent(id) + suffix, body ? "PATCH" : "DELETE", body);
    notice.value = success;
    await load(kind);
    if (kind === "reports") await load("discussions");
    lists.events = null;
    return true;
  } catch (e) {
    failed.value = true;
    notice.value = e.message;
  } finally { pending.value = false; }
}

function changeBan(row) {
  const action = row.banned ? "解除封禁" : "封禁";
  if (confirm("确定对 " + row.email + " " + action + "？" + (row.banned ? "" : "该账号将无法登录或继续访问受限内容，会员期限不变。"))) {
    update("visitors", row.email, { banned: !row.banned }, "已" + action + "。", "/banned");
  }
}

function review(row, decision) {
  const prompt = decision === "returned" ? "将帖子退回草稿、取消置顶并处理该帖全部待审举报" : "驳回这条举报";
  if (confirm("确定" + prompt + "？")) update("reports", row.id, { decision }, decisions[decision] + "。");
}

function remove(row) {
  const label = projects.value ? "项目「" + row.title + "」" : "账号「" + row.email + "」及其会员资格";
  if (confirm("确定永久删除" + label + "吗？此操作无法撤销。")) {
    update(tab.value, projects.value ? row.id : row.email, null, "已删除" + label + "。");
  }
}

async function grant(row, duration) {
  const target = row?.email || email.value.trim().toLowerCase();
  const account = row || recipient.value;
  const expiry = account ? date(renewalDate(account.memberUntil, duration, Date.now())) : "以服务器记录为准";
  if (!confirm("为 " + target + " 增加 " + duration + " 个月会员？每月按 30 天计算。预计到期日为 " + expiry + "。")) return;
  if (await update("visitors", target, { extendMonths: duration }, "已为 " + target + " 增加 " + duration + " 个月会员。") && !row) email.value = "";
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
          <h1>{{ sections[tab].title }}</h1></div>
        <a v-if="projects" class="primary" href="/editor">＋ 新建项目</a>
      </div>
      <div class="admin-summary" aria-label="后台概览">
        <button v-for="item in overview" :key="item.status" :disabled="pending"
          :aria-pressed="item.kind === tab && filter[tab] === item.status"
          @click="focusList(item.kind, item.status)">
          <span>{{ item.label }} <span aria-hidden="true">↗</span></span>
          <b>{{ item.count ?? "—" }}</b>
        </button>
      </div>
      <nav class="admin-tabs" aria-label="管理内容">
        <button v-for="(label, kind) in { projects: '项目', visitors: '会员', discussions: '论坛', reports: '举报', events: '日志' }" :key="kind"
          :aria-pressed="tab === kind" :disabled="pending" @click="select(kind)">
          {{ label }} <b v-if="kind !== 'events'">{{ kind === "reports" ? lists.reports?.filter(r => r.status === "pending").length ?? "—" : lists[kind]?.length ?? "—" }}</b>
        </button>
      </nav>
      <form v-if="tab === 'visitors'" class="admin-surface admin-grant" @submit.prevent="grant(null, months)">
        <strong>开通或续费会员</strong>
        <input v-model="email" id="visitor-add-email" aria-label="已注册邮箱" type="email" placeholder="输入已注册邮箱" required :disabled="pending">
        <select v-model="months" aria-label="会员期限" :disabled="pending">
          <option v-for="n in [1,3,6,12]" :key="n" :value="n">{{ n }} 个月</option>
        </select>
        <button class="primary" :disabled="pending || loading.visitors || recipient?.pending">核对并开通</button>
        <small v-if="recipient">{{ recipient.pending ? "该账号尚未完成注册。" : "预计到期日 " + date(renewalDate(recipient.memberUntil, months, now)) + " · 每月按 30 天计算" }}</small>
      </form>
      <div class="admin-tools" @input="page = 1" @change="page = 1">
        <input v-model="search[tab]" type="search" :placeholder="sections[tab].search" :aria-label="sections[tab].search">
        <select v-if="sections[tab].choices" v-model="filter[tab]" aria-label="状态筛选">
          <option value="">全部状态</option>
          <option v-for="(label, value) in sections[tab].choices" :key="value" :value="value">{{ label }}</option>
        </select>
        <select v-if="projects && tags.length" v-model="tag" aria-label="标签筛选">
          <option value="">全部标签</option>
          <option v-for="value in tags" :key="value">{{ value }}</option>
        </select>
      </div>
      <div class="admin-results">
        <span v-if="lists[tab]" role="status">匹配 {{ rows.length }} 条{{ tab === "discussions" ? " · 最多 200 篇已发布帖子，置顶优先" : tab === "reports" ? " · 最多 200 条，待审核优先" : tab === "events" ? " · 最近 200 条" : "" }}</span>
        <button v-if="search[tab] || filter[tab] || (projects && tag)" @click="focusList(tab)">清除筛选</button>
        <button :disabled="loading[tab] || pending" @click="load(tab)">{{ loading[tab] ? "刷新中…" : "刷新列表" }}</button>
      </div>
      <p v-if="notice" id="message" :role="failed ? 'alert' : 'status'" class="admin-notice">{{ notice }}</p>
      <section class="admin-surface" :id="projects ? 'project-list' : tab === 'visitors' ? 'visitor-list' : tab === 'discussions' ? 'discussion-list' : tab + '-list'">
        <div v-if="errors[tab]" class="admin-state" role="alert">{{ errors[tab] }} <button @click="load(tab)">重新加载</button></div>
        <div v-else-if="!lists[tab]" class="admin-state" role="status">正在加载…</div>
        <div v-else-if="!rows.length" class="admin-state">{{ lists[tab].length ? "没有匹配的结果，请调整搜索或筛选条件。" : projects ? "还没有项目。" : tab === "visitors" ? "还没有注册用户。" : tab === "reports" ? "暂时没有举报。" : tab === "events" ? "暂时没有操作记录。" : "还没有已发布的帖子。" }}</div>
        <article v-for="row in visible" :key="row.id || row.email" class="admin-row">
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
                <button v-for="t in row.tags" :key="t" @click="page = 1; tag = tag === t ? '' : t"># {{ t }}</button>
              </div>
            </div>
            <div class="admin-actions">
              <a :href="'/editor?id=' + encodeURIComponent(row.id)">编辑</a>
              <button :disabled="pending" @click="update(tab, row.id, { pinned: !row.pinned }, row.pinned ? '已取消置顶。' : '已置顶。')">{{ row.pinned ? "取消置顶" : "置顶" }}</button>
              <button :disabled="pending" @click="update(tab, row.id, { status: row.status === 'draft' ? 'published' : 'draft' }, row.status === 'draft' ? '已发布。' : '已转为草稿。')">{{ row.status === "draft" ? "发布" : "转草稿" }}</button>
              <button class="danger" :disabled="pending" @click="remove(row)">删除</button>
            </div>
          </template>
          <template v-else-if="tab === 'events'">
            <div class="admin-info">
              <div class="admin-meta"><span class="admin-badge">{{ row.action }}</span><time>{{ new Date(row.created_at).toLocaleString("zh-CN") }}</time></div>
              <p>{{ row.target }}</p>
            </div>
          </template>
          <template v-else-if="tab === 'reports'">
            <div class="admin-info">
              <div class="admin-meta">
                <span class="admin-badge" :class="{ muted: row.status !== 'pending' }">{{ decisions[row.status] }}</span>
                <span>{{ row.forum_posts?.author_username }}</span><time>{{ date(row.created_at) }}</time>
              </div>
              <h2>{{ row.forum_posts?.title }}</h2>
              <p>举报理由 · {{ row.reason }}</p>
            </div>
            <div class="admin-actions">
              <a :href="'/forum?post=' + encodeURIComponent(row.post_id)" target="_blank" rel="noopener">查看帖子 ↗</a>
              <template v-if="row.status === 'pending'">
                <button :disabled="pending" @click="review(row, 'dismissed')">驳回举报</button>
                <button class="danger" :disabled="pending" @click="review(row, 'returned')">退回草稿</button>
              </template>
            </div>
          </template>
          <template v-else-if="tab === 'discussions'">
            <div class="admin-info">
              <div class="admin-meta">
                <span class="admin-badge" :class="{ muted: row.replyCount }">{{ row.replyCount ? row.replyCount + " 条回复" : "待回复" }}</span>
                <strong v-if="row.pinned">已置顶</strong><span>{{ row.author }}</span><time>{{ date(row.createdAt) }}</time>
              </div>
              <h2>{{ row.title }}</h2>
            </div>
            <div class="admin-actions">
              <button v-if="row.pinned != null" :disabled="pending" @click="update(tab, row.id, { pinned: !row.pinned }, row.pinned ? '已取消置顶。' : '已置顶。', '/pinned')">{{ row.pinned ? "取消置顶" : "置顶" }}</button>
              <a :href="'/forum?post=' + encodeURIComponent(row.id)" target="_blank" rel="noopener">查看讨论 ↗</a>
            </div>
          </template>
          <template v-else>
            <div class="admin-info">
              <div class="admin-meta">
                <span class="admin-badge" :class="{ muted: !matchesStatus(tab, row, 'member', now) }">{{ row.pending ? "待认领" : matchesStatus(tab, row, "member", now) ? "会员" : matchesStatus(tab, row, "expired", now) ? "已到期" : "普通用户" }}</span>
                <strong v-if="matchesStatus(tab, row, 'expiring', now)">7 天内到期</strong>
                <strong v-if="row.banned">已封禁</strong><span v-if="row.memberUntil">会员到期 {{ date(row.memberUntil) }}</span>
              </div>
              <h2>{{ row.username || row.email }}</h2>
              <p v-if="row.username">{{ row.email }}</p>
              <p>{{ row.pending ? "尚未完成邮箱注册" : "注册于 " + date(row.createdAt) }}</p>
            </div>
            <div class="admin-actions">
              <button v-if="!row.pending && row.banned != null" :disabled="pending" @click="changeBan(row)">{{ row.banned ? "解封" : "封禁" }}</button>
              <button v-if="!row.pending" :disabled="pending" @click="grant(row, 1)">＋1 个月</button>
              <button v-if="matchesStatus(tab, row, 'member', now)" :disabled="pending" @click="revoke(row)">取消会员</button>
              <button class="danger" :disabled="pending" @click="remove(row)">删除账号</button>
            </div>
          </template>
        </article>
      </section>
      <nav v-if="pages > 1" class="admin-pages" aria-label="列表分页">
        <button :disabled="page <= 1" @click="goPage(page - 1)">上一页</button>
        <span>{{ page }} / {{ pages }}</span>
        <button :disabled="page >= pages" @click="goPage(page + 1)">下一页</button>
      </nav>
    </template>
  </main>
</template>
