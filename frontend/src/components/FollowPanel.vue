<script setup>
import { computed, ref } from "vue";

const tabs = { following: "我关注的", followers: "关注我的" };
const enabled = ref(false);
const active = ref("");
const result = ref({ items: [] });
const page = ref(1);
const pages = computed(() => Math.ceil(result.value[active.value] / result.value.pageSize));
const loading = ref(false);
const saving = ref(false);
const error = ref("");
const notice = ref("");
const failedImages = ref(new Set());
const panel = ref(null);
let request, refreshFeed, version = 0;

function init(api, reload) {
  request = api;
  refreshFeed = reload;
  enabled.value = true;
  const type = new URLSearchParams(location.search).get("follows");
  load(Object.hasOwn(tabs, type) ? type : "");
}

async function load(type, number = 1) {
  const current = ++version;
  active.value = type;
  page.value = number;
  loading.value = true;
  error.value = notice.value = "";
  try {
    const data = await request("/api/me/follows?type=" + (type || "summary") + "&page=" + number);
    if (current !== version) return;
    if (!Array.isArray(data?.items)) throw new Error("关注列表暂时不可用。");
    if (number > 1 && !data.items.length) return load(type, Math.max(1, Math.ceil(data[type] / data.pageSize)));
    result.value = data;
  } catch (e) {
    if (current === version) error.value = e.message;
  } finally {
    if (current === version) loading.value = false;
  }
}

function select(type) {
  if (active.value !== type || error.value) return load(type);
  version++;
  active.value = notice.value = "";
  loading.value = false;
}

async function change(user) {
  if (saving.value) return;
  saving.value = true;
  notice.value = "";
  try {
    const data = await request("/api/users/" + encodeURIComponent(user.username) + "/follow", { following: !user.isFollowing });
    if (typeof data?.following !== "boolean") throw new Error("操作未确认，请刷新后重试。");
    refreshFeed();
    await load(active.value, page.value);
    notice.value = (data.following ? "已关注 " : "已取消关注 ") + user.username;
  } catch (e) {
    notice.value = e.message;
  } finally {
    saving.value = false;
  }
}

function turn(number) {
  load(active.value, number);
  panel.value.scrollIntoView({ block: "start" });
}

defineExpose({ init });
</script>

<template>
  <section v-if="enabled" ref="panel" class="connections" aria-label="我的关注关系">
    <div class="connections-tabs">
      <button v-for="(label, type) in tabs" :key="type" type="button" :disabled="saving"
        :aria-expanded="active === type" aria-controls="connection-list" @click="select(type)">
        {{ label }} <b>{{ result[type] ?? "—" }}</b>
        <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m3 6 5 5 5-5"/></svg>
      </button>
    </div>
    <p v-if="error" role="alert">{{ error }} <button type="button" @click="load(active, page)">重试</button></p>
    <div id="connection-list" v-show="active" :aria-busy="loading">
      <p v-if="loading" role="status">正在加载…</p>
      <template v-else-if="!error">
        <p v-if="!result.items.length">
          {{ active === "followers" ? "暂时还没有人关注你。" : "还没有关注任何人。" }}
          <a href="/forum">逛逛论坛 ↗</a>
        </p>
        <ul v-else>
          <li v-for="(user, i) in result.items" :key="user.username || i">
            <template v-if="user.username">
              <a class="person" :href="'/u/' + encodeURIComponent(user.username)">
                <img v-if="user.avatar && !failedImages.has(user.avatar)" :src="user.avatar" alt="" loading="lazy" @error="failedImages.add(user.avatar)">
                <span v-else class="initial" aria-hidden="true">{{ user.username[0].toUpperCase() }}</span>
                <span class="identity">
                  <strong>{{ user.username }}</strong>
                  <small v-if="user.isFollowing && user.followsYou">互相关注</small>
                  <span v-if="user.bio" class="bio">{{ user.bio }}</span>
                </span>
              </a>
              <div class="person-actions">
                <a v-if="user.isFollowing && user.followsYou" :href="'/messages?to=' + encodeURIComponent(user.username)">私信</a>
                <button type="button" :disabled="saving" :class="{ primary: !user.isFollowing }" @click="change(user)">
                  {{ user.isFollowing ? "取消关注" : "回关" }}
                </button>
              </div>
            </template>
            <span v-else>该账号暂无公开资料</span>
          </li>
        </ul>
        <div v-if="pages > 1" class="pager">
          <button type="button" :disabled="saving || page === 1" @click="turn(page - 1)">上一页</button>
          <span>{{ page }} / {{ pages }}</span>
          <button type="button" :disabled="saving || page >= pages" @click="turn(page + 1)">下一页</button>
        </div>
      </template>
    </div>
    <p v-if="notice" role="status">{{ notice }}</p>
  </section>
</template>

<style scoped>
.connections { margin-top: 20px; border-top: 1px solid var(--line); scroll-margin-top: 96px; font-size: .92rem; }
.connections-tabs, .connections button, .person, .person-actions, .pager, li { display: flex; align-items: center; gap: 10px; }
.connections-tabs { gap: clamp(12px, 4vw, 32px); padding-top: 8px; }
.connections button, .connections a { color: var(--accent-dark); font: inherit; font-weight: 600; text-decoration: none; }
.connections button { cursor: pointer; border: none; background: transparent; min-height: 40px; padding: 8px 4px; gap: 6px; border-radius: var(--radius-sm, 10px); transition: color 160ms var(--ease-apple), background-color 160ms var(--ease-apple); }
.connections button:disabled { opacity: .6; cursor: wait; }
.connections-tabs b { font-variant-numeric: tabular-nums; padding: 2px 8px; background: var(--glass-tint); border-radius: var(--radius-pill, 999px); }
.connections-tabs svg { transition: transform 200ms var(--ease-apple); }
button[aria-expanded=true] svg { transform: rotate(180deg); }
button[aria-expanded=true] b, .connections .primary { background: var(--accent-btn); color: white; }
.connections ul { list-style: none; padding: 0; margin: 8px 0 0; }
li { justify-content: space-between; border-top: 1px solid var(--line); padding: 14px 0; }
li:last-child { padding-bottom: 0; }
.person, .identity { min-width: 0; overflow-wrap: anywhere; }
.person img, .initial { width: 42px; height: 42px; border-radius: 50%; object-fit: cover; flex: none; }
.initial { display: grid; place-items: center; background: var(--glass-tint); font-size: 1.1rem; }
.person strong { color: var(--ink); font-size: 1rem; }
.connections a:hover, .person:hover strong { text-decoration: underline; }
.identity small { display: inline-block; margin-left: 8px; font-weight: 500; }
.bio { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 3px; }
.bio, .connections p, .pager { color: var(--muted); font-size: .86rem; font-weight: 400; }
.connections p { margin: 14px 0 0; }
.connections p button { display: inline; }
.person-actions { flex: none; font-size: .86rem; gap: 12px; }
.person-actions button { border: 1px solid var(--line); border-radius: var(--radius-pill, 999px); min-height: 36px; padding: 6px 14px; background: var(--card); }
.person-actions button:hover { border-color: var(--accent); }
.pager { justify-content: center; margin-top: 12px; gap: 18px; }
@media (max-width: 520px) {
  .connections-tabs { justify-content: space-between; gap: 4px; font-size: .85rem; }
  .connections-tabs button { gap: 2px; }
  .person-actions { flex-direction: column-reverse; gap: 6px; }
  .person-actions button { padding: 7px 10px; }
  .person img, .initial { width: 34px; height: 34px; }
  .identity small { display: block; margin: 2px 0 0; }
}
</style>
