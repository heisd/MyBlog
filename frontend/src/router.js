import { createRouter, createWebHistory } from "vue-router";

const routes = [
  { path: "/", component: () => import("./pages/HomeView.vue"), meta: { requiresLogin: true, authNav: true, assistant: true } },
  { path: "/projects", component: () => import("./pages/ProjectsView.vue"), meta: { requiresLogin: true, authNav: true, assistant: true } },
  { path: "/project/:id", component: () => import("./pages/ProjectDetailView.vue"), meta: { requiresLogin: true, authNav: true, assistant: true } },
  { path: "/about", component: () => import("./pages/AboutView.vue"), meta: { authNav: true, assistant: true } },
  { path: "/contact", component: () => import("./pages/ContactView.vue"), meta: { authNav: true, assistant: true } },
  { path: "/welcome", component: () => import("./pages/WelcomeView.vue"), meta: { authNav: true, assistant: false } },
  { path: "/forum", component: () => import("./pages/ForumView.vue"), meta: { authNav: true, assistant: true } },
  { path: "/space", component: () => import("./pages/SpaceView.vue"), meta: { authNav: true, assistant: true } },
  { path: "/u/:username", component: () => import("./pages/UserView.vue"), meta: { authNav: true, assistant: true } },
  { path: "/messages", component: () => import("./pages/MessagesView.vue"), meta: { authNav: true, assistant: true } },
  { path: "/pets", component: () => import("./pages/PetsView.vue"), meta: { authNav: true, assistant: true } },
  { path: "/admin", component: () => import("./pages/AdminView.vue"), meta: { authNav: false, assistant: false } },
  { path: "/admin-login", component: () => import("./pages/AdminLoginView.vue"), meta: { authNav: false, assistant: false } },
  { path: "/editor", component: () => import("./pages/EditorView.vue"), meta: { authNav: false, assistant: false } },
  { path: "/:pathMatch(.*)*", component: () => import("./pages/NotFoundView.vue"), meta: { authNav: true, assistant: false } },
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

// Check before mounting any page that can show projects.
router.beforeEach(async to => {
  if (!to.meta.requiresLogin) return;
  for (const [key, path, header] of [
    ["visitorAccessToken", "access", "X-Access-Token"],
    ["adminToken", "auth", "Authorization"],
  ]) {
    const token = localStorage.getItem(key);
    if (!token) continue;
    try {
      const response = await fetch("https://myblogbackend-njns.onrender.com/api/" + path + "/verify", {
        headers: { [header]: path === "auth" ? "Bearer " + token : token },
        signal: AbortSignal.timeout(12000),
      });
      if (response.ok && (await response.json()).authenticated) return;
      if (response.status === 401) localStorage.removeItem(key);
    } catch { /* Keep the session for a retry after a cold start. */ }
  }
  return { path: "/welcome", query: to.path === "/" ? {} : { next: to.fullPath }, replace: true };
});

// Drop restored content after a logout in another tab or a back/forward cache restore.
window.addEventListener("storage", event => {
  if (router.currentRoute.value.path === "/admin" && (!event.key || event.key === "adminToken")) location.reload();
  if (router.currentRoute.value.meta.requiresLogin &&
      (event.key === null || ["visitorAccessToken", "adminToken"].includes(event.key))) location.reload();
});
window.addEventListener("pageshow", event => {
  if (event.persisted && (router.currentRoute.value.meta.requiresLogin || ["/admin", "/admin-login"].includes(router.currentRoute.value.path))) location.reload();
});

export default router;
