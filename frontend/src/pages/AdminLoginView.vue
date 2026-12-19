<script setup>
import { onMounted, ref } from "vue";
import { adminApi, adminKey, verifyAdmin } from "../lib/admin-api.js";
import ThemeSelect from "../components/ThemeSelect.vue";
import "../styles/admin.css";

const username = ref("");
const password = ref("");
const visible = ref(false);
const busy = ref(false);
const error = ref("");
const checking = ref(Boolean(localStorage.getItem(adminKey)));

onMounted(async () => {
  if (!checking.value) return;
  try {
    await verifyAdmin();
    location.replace("/admin");
  } catch (e) {
    error.value = e.message;
    checking.value = false;
  }
});

async function login() {
  if (busy.value || checking.value) return;
  if (!username.value.trim() || !password.value) {
    error.value = "请输入管理员用户名和密码。";
    return;
  }
  busy.value = true;
  error.value = "";
  try {
    const data = await adminApi("/api/auth/login", "POST", { username: username.value.trim(), password: password.value });
    if (typeof data.token !== "string" || !data.token) throw new Error("未收到有效的登录凭证，请重试。");
    localStorage.setItem(adminKey, data.token);
    location.replace("/admin");
  } catch (e) {
    error.value = e.message;
    busy.value = false;
  }
}
</script>

<template>
  <main class="admin-shell login-shell">
    <header class="admin-bar">
      <a href="/welcome" class="admin-brand">HEISD.STARK</a>
      <ThemeSelect />
    </header>
    <section class="admin-login admin-surface">
      <svg class="shield" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 2 4 5v6c0 5 4 9 8 11 4-2 8-6 8-11V5Z"/><path d="m8.5 11.5 2.5 2.5 5-5"/>
      </svg>
      <h1>管理员登录</h1>
      <p>使用站点管理员账号管理项目和会员。</p>
      <p v-if="checking" role="status">正在验证登录状态…</p>
      <form v-else id="login-form" @submit.prevent="login">
        <label for="username">管理员用户名</label>
        <input id="username" v-model="username" name="username" autocomplete="username" autocapitalize="none" required>
        <label for="password">密码</label>
        <div class="password-input">
          <input id="password" v-model="password" name="password" :type="visible ? 'text' : 'password'" autocomplete="current-password" required>
          <button type="button" :aria-pressed="visible" aria-controls="password" @click="visible = !visible">{{ visible ? "隐藏" : "显示" }}</button>
        </div>
        <p v-if="error" id="message" role="alert">{{ error }}</p>
        <button type="submit" class="primary" :disabled="busy">{{ busy ? "正在登录…" : "登录后台" }}</button>
      </form>
      <a class="back-link" href="/welcome">← 返回用户登录</a>
    </section>
  </main>
</template>
