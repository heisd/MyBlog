<script setup>
import ThemeSelect from "./ThemeSelect.vue";
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { bindHeaderOffset } from "../lib/header-offset.js";

const props = defineProps({
  overlay: { type: Boolean, default: true },
});

const route = useRoute();
const open = ref(false);
const moreOpen = ref(false);
const headerEl = ref(null);

const primary = [
  { href: "/", label: "首页", match: (path) => path === "/" },
  { href: "/projects", label: "项目", match: (path) => path === "/projects" || path.startsWith("/project/") },
  { href: "/about", label: "关于", match: (path) => path === "/about" },
  { href: "/contact", label: "联系", match: (path) => path === "/contact" },
];

const overflow = [
  { href: "/forum", label: "论坛" },
  { href: "/space", label: "我的空间" },
  { href: "/admin-login", label: "管理后台" },
];

function current(item) {
  return item.match ? item.match(route.path) : route.path === item.href;
}

let stopOffset = () => {};

function syncOffset() {
  stopOffset();
  if (headerEl.value) stopOffset = bindHeaderOffset(headerEl.value, props.overlay);
}

function onDocClick(event) {
  if (!event.target.closest(".site-more")) moreOpen.value = false;
  if (!event.target.closest(".site-header")) open.value = false;
}

function onKey(event) {
  if (event.key === "Escape") {
    open.value = false;
    moreOpen.value = false;
  }
}

function onResize() {
  if (window.innerWidth > 860) open.value = false;
}

onMounted(() => {
  syncOffset();
  document.addEventListener("click", onDocClick);
  document.addEventListener("keydown", onKey);
  window.addEventListener("resize", onResize);
  document.dispatchEvent(new Event("site-header-ready"));
});

onBeforeUnmount(() => {
  stopOffset();
  document.removeEventListener("click", onDocClick);
  document.removeEventListener("keydown", onKey);
  window.removeEventListener("resize", onResize);
});

watch([open, moreOpen], () => {
  nextTick(syncOffset);
});

watch(() => route.fullPath, () => {
  open.value = false;
  moreOpen.value = false;
});
</script>

<template>
  <header
    ref="headerEl"
    class="site-header"
    data-site-header
    :data-overlay="overlay ? 'true' : 'false'"
  >
    <div class="site-header-bar">
      <a class="site-brand" href="/">Heisd.Stark</a>
      <div class="site-header-end">
        <nav class="site-nav-primary" aria-label="站点">
          <a
            v-for="item in primary"
            :key="item.href"
            :href="item.href"
            :aria-current="current(item) ? 'page' : undefined"
          >{{ item.label }}</a>
          <div class="site-more">
            <button
              type="button"
              class="site-more-toggle"
              :aria-expanded="moreOpen ? 'true' : 'false'"
              aria-controls="site-more-panel"
              @click.stop="moreOpen = !moreOpen"
            >更多</button>
            <div id="site-more-panel" class="site-more-panel" :hidden="!moreOpen">
              <a
                v-for="item in overflow"
                :key="item.href"
                :href="item.href"
                :aria-current="route.path === item.href ? 'page' : undefined"
              >{{ item.label }}</a>
              <span data-nav-extra></span>
              <ThemeSelect />
            </div>
          </div>
        </nav>
        <div class="site-auth" data-auth-slot>
          <a class="site-login" href="/welcome" :aria-current="route.path === '/welcome' ? 'page' : undefined">登录</a>
        </div>
        <button
          type="button"
          class="site-menu-toggle"
          :aria-expanded="open ? 'true' : 'false'"
          aria-controls="site-menu"
          @click.stop="open = !open"
        >
          <span class="site-burger" aria-hidden="true"></span>
          <span class="site-sr">{{ open ? "关闭菜单" : "打开菜单" }}</span>
        </button>
      </div>
    </div>
    <nav id="site-menu" class="site-menu" aria-label="菜单" :hidden="!open">
      <a
        v-for="item in primary"
        :key="`m-${item.href}`"
        :href="item.href"
        :aria-current="current(item) ? 'page' : undefined"
      >{{ item.label }}</a>
      <a
        v-for="item in overflow"
        :key="`m-${item.href}`"
        :href="item.href"
        :aria-current="route.path === item.href ? 'page' : undefined"
      >{{ item.label }}</a>
      <span data-nav-extra></span>
      <ThemeSelect />
    </nav>
  </header>
</template>

<style>
.site-header {
  position: sticky;
  top: 0;
  z-index: 30;
  flex: none;
  width: 100%;
  background: var(--header-bg, #f7f3ec);
  border-bottom: 1px solid var(--line, #e5dbcf);
  color: var(--ink, #1f1f1f);
  font-family: var(--font-body);
}
.site-header-bar {
  max-width: 1160px;
  margin: 0 auto;
  min-height: 60px;
  padding: 8px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.site-brand {
  flex: none;
  font-weight: 700;
  color: var(--accent-dark, #8e4317);
  text-decoration: none;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  font-size: 0.95rem;
}
.site-header-end {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 14px;
  min-width: 0;
}
.site-nav-primary {
  display: flex;
  align-items: center;
  gap: 16px;
}
.site-nav-primary > a,
.site-more-toggle,
.site-menu a,
.site-more-panel a {
  color: var(--muted, #6b625b);
  text-decoration: none;
  font-size: 0.96rem;
  font-weight: 700;
  background: none;
  border: none;
  font-family: inherit;
  cursor: pointer;
  padding: 6px 2px;
}
.site-nav-primary > a:hover,
.site-more-toggle:hover,
.site-menu a:hover,
.site-more-panel a:hover,
.site-nav-primary > a[aria-current="page"],
.site-menu a[aria-current="page"],
.site-more-panel a[aria-current="page"] {
  color: var(--accent-dark, #8e4317);
}
.site-nav-primary > a[aria-current="page"] {
  box-shadow: inset 0 -2px 0 var(--accent-dark, #8e4317);
}
.site-header a:focus-visible,
.site-header button:focus-visible {
  outline: 3px solid rgba(204, 106, 45, 0.45);
  outline-offset: 3px;
}
.site-more { position: relative; }
.site-more-panel {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 5;
  min-width: 168px;
  padding: 8px;
  background: var(--card, #fffdf8);
  border: 1px solid var(--line, #e5dbcf);
  border-radius: 14px;
  box-shadow: 0 18px 40px rgba(68, 48, 30, 0.12);
}
.site-more-panel a,
.site-menu a {
  display: block;
  padding: 8px 10px;
  border-radius: 8px;
}
.site-more-panel a:hover,
.site-menu a:hover {
  background: rgba(204, 106, 45, 0.08);
}
.site-header [data-nav-extra] { display: contents; }
.site-auth {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  flex: none;
}
.site-auth a {
  color: var(--muted, #6b625b);
  text-decoration: none;
  font-weight: 700;
  font-size: 0.92rem;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.site-auth a:hover { color: var(--accent-dark, #8e4317); }
.site-login,
.site-auth .site-login {
  padding: 6px 14px;
  border: 1.5px solid var(--accent-dark, #8e4317);
  border-radius: 999px;
  color: var(--accent-dark, #8e4317);
}
.site-login:hover,
.site-auth .site-login:hover {
  background: rgba(142, 67, 23, 0.08);
  color: var(--accent-dark, #8e4317);
}
.site-auth .nav-auth-out { color: #9f1239; }
.site-auth .nav-auth-name {
  max-width: 8em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.site-menu-toggle {
  display: none;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border: 1px solid var(--line, #e5dbcf);
  border-radius: 12px;
  background: var(--card, #fffdf8);
  cursor: pointer;
}
.site-burger,
.site-burger::before,
.site-burger::after {
  display: block;
  width: 18px;
  height: 2px;
  border-radius: 1px;
  background: #3f3832;
  position: relative;
}
.site-burger::before,
.site-burger::after {
  content: "";
  position: absolute;
  left: 0;
}
.site-burger::before { top: -6px; }
.site-burger::after { top: 6px; }
.site-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.site-menu {
  position: absolute;
  left: 0;
  right: 0;
  top: 100%;
  z-index: 4;
  padding: 8px 16px 14px;
  background: var(--header-bg, #f7f3ec);
  border-bottom: 1px solid var(--line, #e5dbcf);
  box-shadow: 0 18px 36px rgba(68, 48, 30, 0.08);
}
.site-menu[hidden],
.site-more-panel[hidden] { display: none !important; }
@media (max-width: 860px) {
  .site-nav-primary { display: none; }
  .site-menu-toggle { display: inline-flex; }
  .site-menu:not([hidden]) { display: grid; }
  .site-auth .nav-auth-name { display: none; }
}
@media (min-width: 861px) {
  .site-menu { display: none !important; }
}
</style>
