<script setup>
import { theme, themes, selectTheme } from "../lib/theme.js";
</script>

<template>
  <label class="theme-select">
    <span>外观主题</span>
    <select :value="theme" @change="selectTheme($event.target.value)">
      <option v-for="item in themes" :key="item.id" :value="item.id">{{ item.label }}</option>
    </select>
  </label>
</template>

<style scoped>
.theme-select {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 6px;
  padding: 10px 12px 6px;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 0.88rem;
  font-weight: 600;
}

.theme-select select {
  width: auto;
  min-height: 34px;
  padding: 4px 10px;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm, 10px);
  background: var(--card, #fff);
  color: var(--ink);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 160ms var(--ease-apple), box-shadow 160ms var(--ease-apple);
}

.theme-select select:hover {
  border-color: var(--line-strong);
}

.theme-select select:focus-visible {
  outline: none;
  border-color: var(--accent);
  box-shadow: var(--focus-ring);
}

@media (max-width: 860px) {
  .theme-select {
    min-height: var(--touch-min, 44px);
    padding: 8px 12px 4px;
  }
  .theme-select select {
    min-height: var(--touch-min, 44px);
    padding: 8px 14px;
  }
}
</style>
