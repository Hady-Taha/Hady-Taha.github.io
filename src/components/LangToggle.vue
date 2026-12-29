<script setup>
/** One-tap language switch. Shows the language you would switch to. */
import { computed, inject } from 'vue'
import { locales, nextLocale } from '../lib/i18n'

const switchLanguage = inject('switchLanguage')
const target = computed(() => locales[nextLocale()])
</script>

<template>
  <button
    type="button"
    class="type-label grid h-10 min-w-10 place-items-center rounded-full px-3 text-fg transition-colors duration-500 hover:bg-fg/8"
    :lang="nextLocale()"
    :aria-label="target.name"
    @click="switchLanguage"
  >
    {{ target.label }}
  </button>
</template>
