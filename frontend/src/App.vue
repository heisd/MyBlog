<script setup>
import { useRoute, useRouter } from "vue-router";

const route = useRoute();
const router = useRouter();

function loadScript(src) {
  const absolute = new URL(src, location.origin).href;
  if ([...document.scripts].some((script) => script.src === absolute)) return;
  const script = document.createElement("script");
  script.src = src;
  script.async = false;
  document.body.appendChild(script);
}

function installPageScripts() {
  document.documentElement.dataset.assistant = route.meta.assistant ? "on" : "off";
  if (route.meta.authNav) loadScript("/nav-auth.js");
  if (route.meta.assistant) loadScript("/assistant.js");
}

// The shell mounts before the first route's async page is ready, so meta is
// still empty in onMounted. Wait until the router has finished that navigation.
router.isReady().then(installPageScripts);
router.afterEach(installPageScripts);
</script>

<template>
  <router-view />
</template>
