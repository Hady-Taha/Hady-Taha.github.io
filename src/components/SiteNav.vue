<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { site, ui } from '../data/site'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/gsap'
import { appReady } from '../lib/ready'
import { lockScroll, scrollToTarget } from '../lib/scroll'
import BrandMark from './BrandMark.vue'
import ThemeToggle from './ThemeToggle.vue'
import LangToggle from './LangToggle.vue'

const sections = ['about', 'work', 'experience', 'contact']

const bar = ref(null)
const overlay = ref(null)
const open = ref(false)
const hidden = ref(false)
const scrolled = ref(false)
const active = ref('')

let ctx
let menu

function go(id) {
  open.value = false
  scrollToTarget(id === 'top' ? 0 : `#${id}`)
}

function onKeydown(e) {
  if (e.key === 'Escape') open.value = false
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)

  appReady.then(() => {
    const reduced = prefersReducedMotion()

    ctx = gsap.context(() => {
      // Solid backing once the page moves; tuck away on the way down, return on the way up.
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate(self) {
          const y = self.scroll()
          scrolled.value = y > 16
          hidden.value = !open.value && self.direction === 1 && y > window.innerHeight * 0.5
        },
      })

      sections.forEach((id) => {
        ScrollTrigger.create({
          trigger: `#${id}`,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle(self) {
            if (self.isActive) active.value = id
            else if (active.value === id) active.value = ''
          },
        })
      })

      if (reduced) return

      // Animate the inner bar, not the header: GSAP transforms would override
      // the translate utility that tucks the header away.
      gsap.from(bar.value, { autoAlpha: 0, y: -14, duration: 1.2, delay: 0.5, clearProps: 'all' })

      menu = gsap
        .timeline({
          paused: true,
          defaults: { ease: 'expo.out' },
          onReverseComplete: () => gsap.set(overlay.value, { visibility: 'hidden' }),
        })
        .fromTo(
          overlay.value,
          { clipPath: 'inset(0% 0% 100% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'expo.inOut' },
        )
        .from('[data-menu-item]', { yPercent: 115, duration: 1, stagger: 0.07 }, 0.35)
        .from('[data-menu-meta]', { autoAlpha: 0, y: 12, duration: 0.7, stagger: 0.06 }, 0.6)
    })
  })
})

watch(open, (isOpen) => {
  lockScroll(isOpen)
  if (isOpen) hidden.value = false

  if (!menu) {
    gsap.set(overlay.value, { visibility: isOpen ? 'visible' : 'hidden' })
    return
  }
  if (isOpen) {
    gsap.set(overlay.value, { visibility: 'visible' })
    menu.timeScale(1).play()
  } else {
    menu.timeScale(1.7).reverse()
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  lockScroll(false)
  ctx?.revert()
})
</script>

<template>
  <header
    class="fixed inset-x-0 top-0 z-50 transition-transform duration-700 ease-expo"
    :class="hidden ? '-translate-y-full' : 'translate-y-0'"
  >
    <!-- Backing fades in separately so the bar itself never flickers. -->
    <div
      class="absolute inset-0 border-b border-line bg-bg/80 backdrop-blur-md transition-opacity duration-500"
      :class="scrolled && !open ? 'opacity-100' : 'opacity-0'"
      aria-hidden="true"
    />

    <div ref="bar" class="container-x relative flex h-16 items-center justify-between md:h-20">
      <a
        href="#top"
        class="group flex items-center gap-3 text-[0.9375rem] font-[560] tracking-[-0.01em]"
        @click.prevent="go('top')"
      >
        <BrandMark />
        {{ site.name }}
      </a>

      <div class="flex items-center md:gap-6">
        <nav class="hidden md:block" :aria-label="ui.menu">
          <ul class="flex items-center gap-8 text-[0.9375rem]">
            <li v-for="id in sections" :key="id">
              <a
                :href="`#${id}`"
                class="flex items-center gap-2 transition-colors duration-500"
                :class="active === id ? 'text-fg' : 'text-muted hover:text-fg'"
                :aria-current="active === id ? 'true' : undefined"
                @click.prevent="go(id)"
              >
                <span
                  class="size-1 rounded-full bg-accent transition-transform duration-500 ease-expo"
                  :class="active === id ? 'scale-100' : 'scale-0'"
                  aria-hidden="true"
                />
                <span class="roll"><span :data-text="ui.nav[id]">{{ ui.nav[id] }}</span></span>
              </a>
            </li>
          </ul>
        </nav>

        <div class="flex items-center">
          <LangToggle />
          <ThemeToggle />
        </div>

        <button
          type="button"
          class="-me-2 flex h-10 items-center gap-3 rounded-full px-2 md:hidden"
          :aria-expanded="open"
          aria-controls="site-menu"
          @click="open = !open"
        >
          <span class="type-label">{{ open ? ui.close : ui.menu }}</span>
          <span class="relative block h-2.5 w-6" aria-hidden="true">
            <span
              class="absolute left-0 top-0 h-px w-full bg-fg transition-transform duration-500 ease-expo"
              :class="open ? 'translate-y-[5px] rotate-45' : ''"
            />
            <span
              class="absolute bottom-0 left-0 h-px w-full bg-fg transition-transform duration-500 ease-expo"
              :class="open ? '-translate-y-[4px] -rotate-45' : ''"
            />
          </span>
        </button>
      </div>
    </div>
  </header>

  <!-- Full-screen menu for small screens. -->
  <div
    id="site-menu"
    ref="overlay"
    class="invisible fixed inset-0 z-40 flex flex-col bg-bg md:hidden"
    :inert="!open"
  >
    <nav class="container-x flex flex-1 flex-col justify-center pt-16" :aria-label="ui.menu">
      <ul class="border-t border-line">
        <li v-for="(id, i) in sections" :key="id" class="overflow-hidden border-b border-line">
          <a :href="`#${id}`" class="flex items-baseline gap-5 py-4" data-menu-item @click.prevent="go(id)">
            <span class="type-label text-accent-ink">0{{ i + 1 }}</span>
            <span class="type-display text-[clamp(2.5rem,13vw,4.5rem)]">{{ ui.nav[id] }}</span>
          </a>
        </li>
      </ul>
    </nav>

    <div class="container-x type-label flex items-center justify-between pb-8 text-muted">
      <a :href="`mailto:${site.email}`" data-menu-meta>{{ site.email }}</a>
    </div>
  </div>
</template>
