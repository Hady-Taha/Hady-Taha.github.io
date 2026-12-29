<script setup>
import { nextTick, provide, ref } from 'vue'
import { gsap, prefersReducedMotion } from './lib/gsap'
import { locale, nextLocale, setLocale } from './lib/i18n'
import { resetReady } from './lib/ready'
import SitePage from './components/SitePage.vue'

const curtain = ref(null)
let switching = false

/** Fade to the page colour, rebuild in the other language, fade back in. */
async function switchLanguage() {
  if (switching) return
  switching = true

  const reduced = prefersReducedMotion()
  if (!reduced) await gsap.to(curtain.value, { autoAlpha: 1, duration: 0.45, ease: 'power2.out' })

  resetReady()
  window.scrollTo(0, 0)
  setLocale(nextLocale()) // changes the key below, which rebuilds the page
  await nextTick()
  window.scrollTo(0, 0)

  if (!reduced) await gsap.to(curtain.value, { autoAlpha: 0, duration: 0.6, delay: 0.15, ease: 'power2.inOut' })
  switching = false
}

provide('switchLanguage', switchLanguage)
</script>

<template>
  <SitePage :key="locale" />

  <div ref="curtain" class="invisible fixed inset-0 z-[85] bg-bg opacity-0" aria-hidden="true" />
  <div class="grain" aria-hidden="true" />
</template>
