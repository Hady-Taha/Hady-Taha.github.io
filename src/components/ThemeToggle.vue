<script setup>
import { ui } from '../data/site'
import { useTheme } from '../composables/useTheme'

const { isDark, toggle } = useTheme()
</script>

<template>
  <button
    type="button"
    class="grid size-10 place-items-center rounded-full text-fg transition-colors duration-500 hover:bg-fg/8"
    :aria-label="isDark ? ui.themeToLight : ui.themeToDark"
    :aria-pressed="isDark"
    @click="toggle"
  >
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      class="transition-transform duration-700 ease-expo"
      :class="isDark ? 'rotate-180' : ''"
      aria-hidden="true"
    >
      <circle cx="9" cy="9" r="7.25" stroke="currentColor" stroke-width="1.5" />
      <path d="M9 1.75a7.25 7.25 0 0 1 0 14.5z" fill="currentColor" />
    </svg>
  </button>
</template>
