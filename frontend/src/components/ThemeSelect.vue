<script setup>
import { theme, themes, selectTheme } from "../lib/theme.js";
</script>

<template>
  <label class="theme-select">
    主题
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
  margin-top: 4px;
  padding: 10px 10px 4px;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-weight: 700;
}
.theme-select select {
  width: auto;
  padding: 6px 8px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--card, white);
  color: var(--accent-dark);
  font: inherit;
  cursor: pointer;
}
</style>
