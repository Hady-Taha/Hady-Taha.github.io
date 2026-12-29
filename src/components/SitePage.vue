<script setup>
/**
 * The whole page in one language. App.vue keys this component by language, so
 * switching builds a fresh page: text is re-split, the wordmark re-fitted and
 * every scroll animation re-measured for the new direction.
 */
import { nextTick, onMounted, onUnmounted } from 'vue'
import { site, ui } from '../data/site'
import { ScrollTrigger } from '../lib/gsap'
import { hideCursor } from '../lib/cursor'
import { fontsLoaded, markReady } from '../lib/ready'
import { destroySmoothScroll, initSmoothScroll } from '../lib/scroll'
import SiteNav from './SiteNav.vue'
import HeroSection from './HeroSection.vue'
import AboutSection from './AboutSection.vue'
import WorkSection from './WorkSection.vue'
import ExperienceSection from './ExperienceSection.vue'
import ContactSection from './ContactSection.vue'
import CursorBadge from './CursorBadge.vue'

let alive = true

onMounted(async () => {
  // The scroller must exist before any section creates its ScrollTriggers.
  initSmoothScroll()
  await fontsLoaded(`${site.name} ${site.heroLine || ''} ${site.tagline}`)
  if (!alive) return
  markReady()
  await nextTick()
  requestAnimationFrame(() => alive && ScrollTrigger.refresh())
})

onUnmounted(() => {
  alive = false
  hideCursor()
  destroySmoothScroll()
})
</script>

<template>
  <a href="#main" class="skip-link">{{ ui.skip }}</a>

  <!-- Fixed UI lives outside the smooth scroller, which transforms its content. -->
  <SiteNav />

  <div id="smooth-wrapper">
    <div id="smooth-content">
      <main id="main">
        <HeroSection />
        <AboutSection />
        <WorkSection />
        <ExperienceSection />
      </main>
      <ContactSection />
    </div>
  </div>

  <CursorBadge />
</template>
