import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import "./styles/base.css";
import { initTheme } from "./lib/theme.js";

initTheme();

createApp(App).use(router).mount("#app");
