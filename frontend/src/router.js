import { createRouter, createWebHistory } from "vue-router";
import { getApiBase } from "./lib/api-base.js";

const routes = [
  { path: "/", component: () => import("./pages/HomeView.vue"), meta: { requiresLogin: true, authNav: true, assistant: true, title: "Heisd.Stark | 个人博客" } },
  { path: "/projects", component: () => import("./pages/ProjectsView.vue"), meta: { requiresLogin: true, authNav: true, assistant: true, title: "项目归档 | Heisd.Stark" } },
  { path: "/project/:id", component: () => import("./pages/ProjectDetailView.vue"), meta: { requiresLogin: true, authNav: true, assistant: true, title: "项目详情 | Heisd.Stark" } },
  { path: "/about", component: () => import("./pages/AboutView.vue"), meta: { authNav: true, assistant: true, title: "关于 | Heisd.Stark" } },
  { path: "/contact", component: () => import("./pages/ContactView.vue"), meta: { authNav: true, assistant: true, title: "联系 | Heisd.Stark" } },
  { path: "/welcome", component: () => import("./pages/WelcomeView.vue"), meta: { authNav: true, assistant: false, title: "登录与注册 | Heisd.Stark" } },
  { path: "/forum", component: () => import("./pages/ForumView.vue"), meta: { authNav: true, assistant: true, title: "论坛 | Heisd.Stark" } },
  { path: "/space", component: () => import("./pages/SpaceView.vue"), meta: { authNav: true, assistant: true, title: "我的空间 | Heisd.Stark" } },
  { path: "/u/:username", component: () => import("./pages/UserView.vue"), meta: { authNav: true, assistant: true, title: "用户主页 | Heisd.Stark" } },
  { path: "/messages", component: () => import("./pages/MessagesView.vue"), meta: { authNav: true, assistant: true, title: "私信 | Heisd.Stark" } },
  { path: "/pets", component: () => import("./pages/PetsView.vue"), meta: { authNav: true, assistant: true, title: "电子宠物 | Heisd.Stark" } },
  { path: "/admin", component: () => import("./pages/AdminView.vue"), meta: { authNav: false, assistant: false, title: "管理后台 | Heisd.Stark" } },
  { path: "/admin-login", component: () => import("./pages/AdminLoginView.vue"), meta: { authNav: false, assistant: false, title: "管理员登录 | Heisd.Stark" } },
  { path: "/editor", component: () => import("./pages/EditorView.vue"), meta: { authNav: false, assistant: false, title: "文章编辑器 | Heisd.Stark" } },
  { path: "/:pathMatch(.*)*", component: () => import("./pages/NotFoundView.vue"), meta: { authNav: true, assistant: false, title: "页面不存在 | Heisd.Stark" } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from) {
    if (to.path === "/forum" && from.path === "/forum") return false;
    if (to.hash) {
      return new Promise((resolve) => {
        requestAnimationFrame(() => {
          const el = document.querySelector(to.hash);
          if (el) el.scrollIntoView();
          resolve(false);
        });
      });
    }
    return { top: 0 };
  },
});

// Short-lived in-memory auth verification cache (45s) to avoid redundant network stalls
// on rapid intra-app route transitions, while always clearing immediately on logout/401.
const AUTH_CACHE_TTL_MS = 45000;
let authCache = { key: "", token: "", verifiedAt: 0 };

function clearAuthCache() {
  authCache = { key: "", token: "", verifiedAt: 0 };
}

function hasValidCachedAuth() {
  if (!authCache.key || !authCache.token) return false;
  if (Date.now() - authCache.verifiedAt > AUTH_CACHE_TTL_MS) return false;
  return localStorage.getItem(authCache.key) === authCache.token;
}

// Check before mounting any page that can show projects.
router.beforeEach(async to => {
  if (!to.meta.requiresLogin) return;
  if (hasValidCachedAuth()) return;
  const apiBase = getApiBase();
  for (const [key, path, header] of [
    ["visitorAccessToken", "access", "X-Access-Token"],
    ["adminToken", "auth", "Authorization"],
  ]) {
    const token = localStorage.getItem(key);
    if (!token) continue;
    try {
      const response = await fetch(apiBase + "/api/" + path + "/verify", {
        headers: { [header]: path === "auth" ? "Bearer " + token : token },
        signal: AbortSignal.timeout(15000),
      });
      if (response.ok && (await response.json()).authenticated) {
        authCache = { key, token, verifiedAt: Date.now() };
        return;
      }
      if (response.status === 401) {
        localStorage.removeItem(key);
        clearAuthCache();
      }
    } catch { /* Keep the session for a retry after a cold start. */ }
  }
  return { path: "/welcome", query: to.path === "/" ? {} : { next: to.fullPath }, replace: true };
});

router.afterEach(to => {
  if (to.meta?.title && typeof document !== "undefined") {
    document.title = to.meta.title;
  }
});

// Drop restored content after a logout in another tab or a back/forward cache restore.
window.addEventListener("storage", event => {
  if (event.key === null || ["visitorAccessToken", "adminToken"].includes(event.key)) {
    clearAuthCache();
  }
  if (router.currentRoute.value.path === "/admin" && (!event.key || event.key === "adminToken")) location.reload();
  if (router.currentRoute.value.meta.requiresLogin &&
      (event.key === null || ["visitorAccessToken", "adminToken"].includes(event.key))) location.reload();
});
window.addEventListener("pageshow", event => {
  if (event.persisted && (router.currentRoute.value.meta.requiresLogin || ["/admin", "/admin-login"].includes(router.currentRoute.value.path))) {
    clearAuthCache();
    location.reload();
  }
});

export default router;
