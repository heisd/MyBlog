<script setup>
import { theme, themes, selectTheme, colorScheme, colorSchemes, selectColorScheme } from "../lib/theme.js";
</script>

<template>
  <div class="appearance-controls">
    <label class="theme-select">
      <span>色彩主题</span>
      <select :value="theme" @change="selectTheme($event.target.value)">
        <option v-for="item in themes" :key="item.id" :value="item.id">{{ item.label }}</option>
      </select>
    </label>
    <div class="scheme-row" role="group" aria-label="外观模式">
      <button
        v-for="item in colorSchemes"
        :key="item.id"
        type="button"
        :aria-pressed="colorScheme === item.id ? 'true' : 'false'"
        @click="selectColorScheme(item.id)"
      >{{ item.label }}</button>
    </div>
  </div>
</template>

<style scoped>
.appearance-controls {
  margin-top: 6px;
  padding: 10px 10px 4px;
  border-top: 1px solid var(--line);
  display: grid;
  gap: 8px;
}

.theme-select {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: var(--muted);
  font-size: 0.86rem;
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

.scheme-row {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 3px;
  padding: 3px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--ink) 7%, transparent);
}

.scheme-row button {
  min-height: 30px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
  font: inherit;
  font-size: 0.8rem;
  font-weight: 650;
  cursor: pointer;
  transition: background-color 160ms var(--ease-apple), color 160ms var(--ease-apple), box-shadow 160ms var(--ease-apple);
}

.scheme-row button:hover {
  color: var(--ink);
}

.scheme-row button[aria-pressed="true"] {
  background: var(--card);
  color: var(--ink);
  box-shadow: var(--shadow-sm);
}

@media (max-width: 860px) {
  .theme-select {
    min-height: var(--touch-min, 44px);
  }
  .theme-select select {
    min-height: var(--touch-min, 44px);
    padding: 8px 14px;
  }
  .scheme-row button {
    min-height: 38px;
    font-size: 0.86rem;
  }
}
</style>
