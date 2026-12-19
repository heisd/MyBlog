import { ref } from "vue";

const serif = () => import("@fontsource-variable/noto-serif-sc");
const sans = () => import("@fontsource-variable/noto-sans-sc");
const kai = () => import("lxgw-wenkai-webfont/lxgwwenkai-regular.css");

export const themes = [
  { id: "warm", label: "暖橙", loadFont: serif },
  { id: "ocean", label: "海蓝", loadFont: sans },
  { id: "pine", label: "松绿", loadFont: kai },
  { id: "violet", label: "紫藤", loadFont: serif },
  { id: "pink", label: "樱粉", loadFont: sans },
];

const key = "blog-theme";
export const theme = ref("warm");

function apply(value) {
  const selected = themes.find(item => item.id === value) || themes[0];
  theme.value = selected.id;
  selected.loadFont().catch(() => { /* System fonts remain usable offline. */ });
  if (theme.value === "warm") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme.value;
}

export function initTheme() {
  try {
    apply(localStorage.getItem(key));
  } catch {
    apply("warm");
  }
}

export function selectTheme(value) {
  apply(value);
  try {
    localStorage.setItem(key, theme.value);
  } catch {
    // Keep the current selection even when browser storage is disabled.
  }
}
