<script setup>
/**
 * Diagonal arrow, sized by the surrounding font-size. Mirrors in right-to-left.
 * With `swap`, it animates out and back in when a parent `.group` is hovered.
 */
defineProps({ swap: Boolean })
</script>

<template>
  <span v-if="swap" class="arrow-swap" aria-hidden="true">
    <svg v-for="n in 2" :key="n" width="1em" height="1em" viewBox="0 0 16 16" fill="none">
      <path d="M4.5 11.5l7-7M5.5 4.5h6v6" stroke="currentColor" stroke-width="1.4" />
    </svg>
  </span>
  <svg v-else class="icon-arrow" width="1em" height="1em" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M4.5 11.5l7-7M5.5 4.5h6v6" stroke="currentColor" stroke-width="1.4" />
  </svg>
</template>
