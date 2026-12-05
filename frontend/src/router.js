import { createRouter, createWebHistory } from "vue-router";

const routes = [
  { path: "/", component: () => import("./pages/HomeView.vue"), meta: { authNav: true, assistant: false } },
  { path: "/projects", component: () => import("./pages/ProjectsView.vue"), meta: { authNav: true, assistant: true } },
  { path: "/project/:id", component: () => import("./pages/ProjectDetailView.vue"), meta: { authNav: true, assistant: true } },
  { path: "/about", component: () => import("./pages/AboutView.vue"), meta: { authNav: true, assistant: false } },
  { path: "/contact", component: () => import("./pages/ContactView.vue"), meta: { authNav: true, assistant: false } },
  { path: "/welcome", component: () => import("./pages/WelcomeView.vue"), meta: { authNav: true, assistant: false } },
  { path: "/forum", component: () => import("./pages/ForumView.vue"), meta: { authNav: true, assistant: true } },
  { path: "/space", component: () => import("./pages/SpaceView.vue"), meta: { authNav: true, assistant: true } },
  { path: "/u/:username", component: () => import("./pages/UserView.vue"), meta: { authNav: true, assistant: false } },
  { path: "/messages", component: () => import("./pages/MessagesView.vue"), meta: { authNav: true, assistant: false } },
  { path: "/pets", component: () => import("./pages/PetsView.vue"), meta: { authNav: true, assistant: false } },
  { path: "/admin", component: () => import("./pages/AdminView.vue"), meta: { authNav: false, assistant: false } },
  { path: "/admin-login", component: () => import("./pages/AdminLoginView.vue"), meta: { authNav: false, assistant: false } },
  { path: "/editor", component: () => import("./pages/EditorView.vue"), meta: { authNav: false, assistant: false } },
  { path: "/:pathMatch(.*)*", component: () => import("./pages/NotFoundView.vue"), meta: { authNav: true, assistant: false } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to) {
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

export default router;
