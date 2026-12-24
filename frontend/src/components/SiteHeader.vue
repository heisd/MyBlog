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
const scrolled = ref(false);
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
let scrollerEl = null;

function syncOffset() {
  stopOffset();
  if (headerEl.value) stopOffset = bindHeaderOffset(headerEl.value, props.overlay);
}

function syncScroll() {
  const y = scrollerEl ? scrollerEl.scrollTop : window.scrollY;
  scrolled.value = y > 10;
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

function jumpToMain(event) {
  const main = document.querySelector("main");
  if (!main) return;
  event.preventDefault();
  if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
  main.focus({ preventScroll: false });
  main.scrollIntoView({ behavior: "smooth", block: "start" });
}

onMounted(() => {
  syncOffset();
  scrollerEl = document.querySelector(".page-scroll");
  syncScroll();
  window.addEventListener("scroll", syncScroll, { passive: true });
  if (scrollerEl) scrollerEl.addEventListener("scroll", syncScroll, { passive: true });
  document.addEventListener("click", onDocClick);
  document.addEventListener("keydown", onKey);
  window.addEventListener("resize", onResize);
  document.dispatchEvent(new Event("site-header-ready"));
});

onBeforeUnmount(() => {
  stopOffset();
  window.removeEventListener("scroll", syncScroll);
  if (scrollerEl) scrollerEl.removeEventListener("scroll", syncScroll);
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
  nextTick(syncScroll);
});
</script>

<template>
  <a class="skip-link" href="#main-content" @click="jumpToMain">跳到正文</a>
  <header
    ref="headerEl"
    class="site-header"
    data-site-header
    :data-overlay="overlay ? 'true' : 'false'"
    :data-scrolled="scrolled || open ? 'true' : 'false'"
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
            >
              <span>更多</span>
              <svg class="site-chevron" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m4 6 4 4 4-4" />
              </svg>
            </button>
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
          <span class="site-burger" :class="{ active: open }" aria-hidden="true"></span>
          <span class="site-sr">{{ open ? "关闭菜单" : "打开菜单" }}</span>
        </button>
      </div>
    </div>
    <nav id="site-menu" class="site-menu" aria-label="菜单" :hidden="!open">
      <div class="site-menu-inner">
        <a
          v-for="item in primary"
          :key="`m-${item.href}`"
          :href="item.href"
          :aria-current="current(item) ? 'page' : undefined"
        >{{ item.label }}</a>
        <div class="site-menu-sep" role="separator"></div>
        <a
          v-for="item in overflow"
          :key="`m-${item.href}`"
          :href="item.href"
          :aria-current="route.path === item.href ? 'page' : undefined"
        >{{ item.label }}</a>
        <span data-nav-extra></span>
        <ThemeSelect />
      </div>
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
  padding-top: env(safe-area-inset-top);
  background: color-mix(in srgb, var(--bg-top, var(--card)) 56%, transparent);
  backdrop-filter: blur(14px) saturate(150%);
  -webkit-backdrop-filter: blur(14px) saturate(150%);
  border-bottom: 1px solid transparent;
  color: var(--ink, #1d1c1a);
  font-family: var(--font-body);
  transition:
    background-color 240ms var(--ease-apple),
    border-color 240ms var(--ease-apple),
    box-shadow 240ms var(--ease-apple);
}

/* Apple HIG Scroll Edge Effect: visually elevate controls once content scrolls beneath */
.site-header[data-scrolled="true"] {
  background: var(--glass-bg-scrolled, rgba(255, 253, 249, 0.84));
  backdrop-filter: var(--glass-blur, blur(22px) saturate(180%));
  -webkit-backdrop-filter: var(--glass-blur, blur(22px) saturate(180%));
  border-bottom-color: var(--line);
  box-shadow:
    var(--glass-highlight),
    0 10px 30px -16px color-mix(in srgb, var(--ink) 16%, transparent);
}

.site-header-bar {
  max-width: var(--page-max, 1120px);
  margin: 0 auto;
  min-height: 62px;
  padding: 8px max(var(--gutter, 24px), env(safe-area-inset-right)) 8px max(var(--gutter, 24px), env(safe-area-inset-left));
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.site-brand {
  flex: none;
  display: inline-flex;
  align-items: center;
  min-height: 40px;
  padding: 4px 2px;
  font-weight: 700;
  color: var(--ink);
  text-decoration: none;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  font-size: 0.92rem;
  transition: color 180ms var(--ease-apple);
}

.site-brand:hover {
  color: var(--accent-dark);
}

.site-header-end {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  min-width: 0;
}

/* Grouped navigation controls inside a calm translucent track */
.site-nav-primary {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border-radius: var(--radius-pill, 999px);
  background: color-mix(in srgb, var(--card) 52%, transparent);
  border: 1px solid color-mix(in srgb, var(--ink) 7%, transparent);
  box-shadow: var(--glass-highlight);
}

.site-nav-primary > a,
.site-more-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-height: 36px;
  padding: 6px 14px;
  border-radius: var(--radius-pill, 999px);
  color: var(--muted);
  text-decoration: none;
  font-size: 0.92rem;
  font-weight: 600;
  background: transparent;
  border: none;
  font-family: inherit;
  cursor: pointer;
  transition:
    color 180ms var(--ease-apple),
    background-color 180ms var(--ease-apple);
}

.site-nav-primary > a:hover,
.site-more-toggle:hover,
.site-more-toggle[aria-expanded="true"] {
  color: var(--ink);
  background: color-mix(in srgb, var(--ink) 6%, transparent);
}

.site-nav-primary > a[aria-current="page"] {
  color: var(--accent-dark);
  background: var(--card);
  box-shadow: var(--shadow-sm);
}

.site-chevron {
  transition: transform 220ms var(--ease-apple);
  opacity: 0.72;
}

.site-more-toggle[aria-expanded="true"] .site-chevron {
  transform: rotate(180deg);
}

.site-header a:focus-visible,
.site-header button:focus-visible {
  outline: 2.5px solid color-mix(in srgb, var(--accent) 65%, transparent);
  outline-offset: 2px;
}

.site-more {
  position: relative;
}

/* Liquid Glass progressive-disclosure popover */
.site-more-panel {
  position: absolute;
  top: calc(100% + 12px);
  right: 0;
  z-index: 20;
  min-width: 196px;
  padding: 8px;
  background: var(--glass-popover);
  backdrop-filter: var(--glass-blur);
  -webkit-backdrop-filter: var(--glass-blur);
  border: 1px solid var(--line);
  border-radius: 18px;
  box-shadow: var(--glass-highlight), var(--shadow-lg);
  transform-origin: top right;
  animation: glass-pop 200ms var(--ease-apple);
}

@keyframes glass-pop {
  from {
    opacity: 0;
    transform: translateY(-6px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.site-more-panel a,
.site-menu a {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 40px;
  padding: 8px 12px;
  border-radius: 10px;
  color: var(--ink);
  text-decoration: none;
  font-size: 0.93rem;
  font-weight: 600;
  transition:
    background-color 160ms var(--ease-apple),
    color 160ms var(--ease-apple);
}

.site-more-panel a:hover,
.site-menu a:hover {
  background: var(--glass-tint);
  color: var(--accent-dark);
}

.site-more-panel a[aria-current="page"],
.site-menu a[aria-current="page"] {
  background: var(--glass-tint);
  color: var(--accent-dark);
  font-weight: 700;
}

.site-header [data-nav-extra] {
  display: contents;
}

.site-auth {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex: none;
}

.site-auth a {
  color: var(--muted);
  text-decoration: none;
  font-weight: 600;
  font-size: 0.9rem;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 38px;
  padding: 4px 8px;
  border-radius: var(--radius-pill, 999px);
  transition: color 180ms var(--ease-apple), background-color 180ms var(--ease-apple);
}

.site-auth a:hover {
  color: var(--accent-dark);
  background: color-mix(in srgb, var(--ink) 5%, transparent);
}

.site-login,
.site-auth .site-login {
  min-height: 38px;
  padding: 6px 16px;
  border: 1px solid color-mix(in srgb, var(--accent-dark) 28%, transparent);
  border-radius: var(--radius-pill, 999px);
  background: var(--card);
  color: var(--accent-dark);
  font-weight: 700;
  box-shadow: var(--shadow-sm);
}

.site-login:hover,
.site-auth .site-login:hover {
  background: var(--accent-btn);
  border-color: var(--accent-btn);
  color: #fff;
}

.site-login[aria-current="page"],
.site-auth .site-login[aria-current="page"] {
  background: var(--accent-btn);
  border-color: var(--accent-btn);
  color: #fff;
}

.site-auth .nav-auth-out {
  color: var(--danger, #b91c1c);
}

.site-auth .nav-auth-name {
  max-width: 8em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--ink);
}

.site-menu-toggle {
  display: none;
  align-items: center;
  justify-content: center;
  width: var(--touch-min, 44px);
  height: var(--touch-min, 44px);
  border: 1px solid var(--line);
  border-radius: var(--radius-md, 14px);
  background: var(--glass-popover);
  box-shadow: var(--glass-highlight), var(--shadow-sm);
  cursor: pointer;
  transition: background-color 180ms var(--ease-apple), border-color 180ms var(--ease-apple);
}

.site-menu-toggle:hover {
  background: var(--card);
  border-color: var(--line-strong);
}

.site-burger,
.site-burger::before,
.site-burger::after {
  display: block;
  width: 18px;
  height: 1.8px;
  border-radius: 2px;
  background: var(--ink);
  position: relative;
  transition: transform 220ms var(--ease-apple), opacity 180ms ease;
}

.site-burger::before,
.site-burger::after {
  content: "";
  position: absolute;
  left: 0;
}

.site-burger::before { top: -5.5px; }
.site-burger::after { top: 5.5px; }

.site-burger.active {
  background: transparent;
}

.site-burger.active::before {
  top: 0;
  transform: rotate(45deg);
}

.site-burger.active::after {
  top: 0;
  transform: rotate(-45deg);
}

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

/* Compact size-class translucent sheet menu */
.site-menu {
  position: absolute;
  left: 0;
  right: 0;
  top: 100%;
  z-index: 15;
  padding: 10px max(var(--gutter, 16px), env(safe-area-inset-right)) 16px max(var(--gutter, 16px), env(safe-area-inset-left));
  background: color-mix(in srgb, var(--card) 96%, transparent);
  backdrop-filter: blur(28px) saturate(180%);
  -webkit-backdrop-filter: blur(28px) saturate(180%);
  border-bottom: 1px solid var(--line);
  box-shadow: var(--shadow-lg);
  animation: sheet-down 220ms var(--ease-apple);
}

@keyframes sheet-down {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.site-menu-inner {
  max-width: var(--page-max, 1120px);
  margin: 0 auto;
  display: grid;
  gap: 2px;
}

.site-menu a {
  min-height: var(--touch-min, 44px);
  padding: 10px 14px;
  font-size: 0.98rem;
}

.site-menu-sep {
  height: 1px;
  margin: 6px 10px;
  background: var(--line);
}

.site-menu[hidden],
.site-more-panel[hidden] {
  display: none !important;
}

@media (max-width: 860px) {
  .site-nav-primary { display: none; }
  .site-menu-toggle { display: inline-flex; }
  .site-menu:not([hidden]) { display: block; }
  .site-auth .nav-auth-name { display: none; }
}

@media (min-width: 861px) {
  .site-menu { display: none !important; }
}

@media (prefers-reduced-motion: reduce) {
  .site-header,
  .site-more-panel,
  .site-menu,
  .site-chevron,
  .site-burger,
  .site-burger::before,
  .site-burger::after {
    transition: none;
    animation: none;
  }
}
</style>
