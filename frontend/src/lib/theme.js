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

export const colorSchemes = [
  { id: "light", label: "浅色" },
  { id: "dark", label: "深色" },
  { id: "auto", label: "自动" },
];

const themeKey = "blog-theme";
const schemeKey = "blog-color-scheme";

export const theme = ref("warm");
export const colorScheme = ref("auto");

function applyTheme(value) {
  const selected = themes.find(item => item.id === value) || themes[0];
  theme.value = selected.id;
  selected.loadFont().catch(() => { /* System fonts remain usable offline. */ });
  if (theme.value === "warm") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme.value;
}

function applyScheme(value) {
  const selected = colorSchemes.find(item => item.id === value) || colorSchemes[2];
  colorScheme.value = selected.id;
  if (colorScheme.value === "auto") delete document.documentElement.dataset.scheme;
  else document.documentElement.dataset.scheme = colorScheme.value;
}

export function initTheme() {
  try {
    applyTheme(localStorage.getItem(themeKey));
    applyScheme(localStorage.getItem(schemeKey) || "auto");
  } catch {
    applyTheme("warm");
    applyScheme("auto");
  }
}

export function selectTheme(value) {
  applyTheme(value);
  try {
    localStorage.setItem(themeKey, theme.value);
  } catch {
    // Keep the current selection even when browser storage is disabled.
  }
}

export function selectColorScheme(value) {
  applyScheme(value);
  try {
    localStorage.setItem(schemeKey, colorScheme.value);
  } catch {
    // Keep the current selection even when browser storage is disabled.
  }
}
