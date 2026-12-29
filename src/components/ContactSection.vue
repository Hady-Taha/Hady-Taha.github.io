<script setup>
import { ref } from 'vue'
import { site, ui } from '../data/site'
import { vMagnetic } from '../lib/magnetic'
import { scrollToTarget } from '../lib/scroll'
import { useReveal } from '../composables/useReveal'
import SectionHeader from './SectionHeader.vue'
import IconArrow from './IconArrow.vue'

const root = ref(null)
const copied = ref(false)
const year = new Date().getFullYear()
const mailto = `mailto:${site.email}`
// Real profile links open in a new tab; a placeholder '#' stays put.
const external = (href) => (/^https?:/.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})

useReveal(root)

let resetTimer
async function copyEmail() {
  try {
    await navigator.clipboard.writeText(site.email)
    copied.value = true
    clearTimeout(resetTimer)
    resetTimer = setTimeout(() => (copied.value = false), 2000)
  } catch {
    window.location.href = mailto // clipboard unavailable: open the mail client instead
  }
}
</script>

<template>
  <!-- The closing band flips the colour scheme, so the page ends on a full stop. -->
  <footer id="contact" ref="root" class="tone-invert mt-28 md:mt-40 lg:mt-48">
    <div class="container-x pb-8 pt-20 md:pt-28">
      <SectionHeader index="04" :title="ui.contact.title" />

      <div class="mt-14 grid grid-cols-12 items-end gap-x-6 gap-y-12 md:mt-24">
        <h3
          class="type-display col-span-12 text-balance text-[clamp(2.75rem,8.6vw,9.5rem)] leading-[0.94] lg:col-span-9"
          data-reveal="lines"
        >
          {{ site.contact.headline }}
        </h3>

        <div class="col-span-12 flex lg:col-span-3 lg:justify-end" data-reveal="fade" data-delay="0.2">
          <a
            v-magnetic="0.3"
            :href="mailto"
            class="group grid size-36 place-items-center rounded-full bg-accent text-[#121211] md:size-44"
          >
            <span class="flex flex-col items-center gap-2.5">
              <span class="text-3xl"><IconArrow swap /></span>
              <span class="type-label">{{ ui.contact.hello }}</span>
            </span>
          </a>
        </div>
      </div>

      <div class="mt-16 grid grid-cols-12 gap-x-6 gap-y-12 border-t border-line pt-8 md:mt-28" data-reveal="stagger">
        <div class="col-span-12 lg:col-span-6">
          <p class="type-label text-muted">{{ ui.contact.write }}</p>
          <div class="mt-4 flex flex-wrap items-baseline gap-x-5 gap-y-2">
            <a
              :href="mailto"
              dir="ltr"
              class="link-line pb-1 text-[clamp(1.5rem,3vw,2.75rem)] font-[540] tracking-[-0.03em] font-stretch-[105%]"
            >
              {{ site.email }}
            </a>
            <button
              type="button"
              class="type-label text-muted transition-colors duration-500 hover:text-fg"
              @click="copyEmail"
            >
              <span aria-live="polite">{{ copied ? ui.contact.copied : ui.contact.copy }}</span>
            </button>
          </div>
        </div>

        <!-- Shown only while there are profile links to list. -->
        <div v-if="site.socials?.length" class="col-span-12 lg:col-span-3 lg:col-start-10">
          <p class="type-label text-muted">{{ ui.contact.elsewhere }}</p>
          <ul class="mt-4 space-y-2.5 text-lg">
            <li v-for="social in site.socials" :key="social.label">
              <a :href="social.href" v-bind="external(social.href)" class="group inline-flex items-center gap-2">
                <span class="link-line">{{ social.label }}</span>
                <span class="text-muted"><IconArrow swap /></span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div class="type-label mt-20 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-muted md:mt-28">
        <span>© {{ year }} {{ site.name }}</span>
        <a
          href="#top"
          class="transition-colors duration-500 hover:text-fg"
          @click.prevent="scrollToTarget(0)"
        >
          {{ ui.contact.top }} ↑
        </a>
      </div>
    </div>
  </footer>
</template>
