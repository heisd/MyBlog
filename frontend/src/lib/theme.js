import { ref } from "vue";

export const themes = [
  { id: "warm", label: "暖橙" },
  { id: "ocean", label: "海蓝" },
  { id: "pine", label: "松绿" },
  { id: "violet", label: "紫藤" },
  { id: "pink", label: "樱粉" },
];

const key = "blog-theme";
export const theme = ref("warm");

function apply(value) {
  theme.value = themes.some(item => item.id === value) ? value : "warm";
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
