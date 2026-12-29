<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { site, ui } from '../data/site'
import { gsap, SplitText, prefersReducedMotion } from '../lib/gsap'
import { appReady } from '../lib/ready'
import { scrollToTarget } from '../lib/scroll'
import HeroName from './HeroName.vue'
import IconArrow from './IconArrow.vue'

const root = ref(null)
const nameRef = ref(null)
const statement = ref(null)
const year = new Date().getFullYear()

let ctx

onMounted(() => {
  appReady.then(async () => {
    if (!root.value) return
    const reduced = prefersReducedMotion()

    // The wordmark settles its rows first; the intro is built on them.
    await nameRef.value.setup({ animate: !reduced })
    if (!root.value || reduced) return

    ctx = gsap.context(() => {
      // One short sequence: the line rises, the rule draws, the rest settles in.
      gsap
        .timeline({ delay: 0.15 })
        .add(nameRef.value.intro(), 0)
        .from('[data-hero="rule"]', { scaleX: 0, duration: 1.8, ease: 'expo.out' }, 0.2)
        .from('[data-hero="fade"]', { autoAlpha: 0, y: 18, duration: 1.2, stagger: 0.09 }, 0.75)

      SplitText.create(statement.value, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'split-line',
        autoSplit: true,
        onSplit: (split) =>
          gsap.from(split.lines, { yPercent: 108, duration: 1.4, ease: 'expo.out', stagger: 0.09, delay: 0.6 }),
      })
    }, root.value)
  })
})

onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <section id="top" ref="root" class="relative flex min-h-svh flex-col">
    <div class="container-x flex flex-1 flex-col pb-4 pt-24 md:pb-6 md:pt-32">
      <!--
        Small screens: facts, pitch, actions, top to bottom.
        Large screens: facts above actions on one side, the pitch on the other.
      -->
      <div
        class="grid flex-1 grid-cols-12 content-between gap-x-6 gap-y-10 lg:grid-rows-[auto_1fr] lg:content-stretch"
      >
        <dl
          class="hero-el type-label col-span-12 grid grid-cols-[auto_1fr] gap-x-8 gap-y-2 self-start text-muted lg:col-span-4 lg:row-start-1"
          data-hero="fade"
        >
          <dt>{{ ui.hero.role }}</dt>
          <dd class="text-fg">{{ site.role }}</dd>
          <dt>{{ ui.hero.experience }}</dt>
          <dd class="text-fg">{{ site.experienceLength }}</dd>
        </dl>

        <p
          ref="statement"
          class="hero-el type-lede col-span-12 self-end text-pretty text-[clamp(1.625rem,2.9vw,3rem)] font-[500] leading-[1.08] tracking-[-0.03em] font-stretch-[105%] lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1"
        >
          {{ site.tagline }}
        </p>

        <div class="col-span-12 self-end lg:col-span-5 lg:col-start-1 lg:row-start-2">
          <p class="hero-el type-label flex items-center gap-3 text-muted" data-hero="fade">
            <span class="status-dot" aria-hidden="true" />
            {{ site.availability }}
          </p>

          <div class="hero-el mt-6 flex flex-wrap gap-3" data-hero="fade">
            <a href="#contact" class="btn btn-solid group" @click.prevent="scrollToTarget('#contact')">
              {{ ui.hero.contact }}
              <IconArrow swap />
            </a>
            <a href="#work" class="btn btn-line" @click.prevent="scrollToTarget('#work')">{{ ui.hero.work }}</a>
          </div>
        </div>
      </div>

      <!-- The wordmark, resting on the bottom edge. -->
      <div class="mt-10 md:mt-14">
        <div class="hero-el type-label flex justify-between pb-3 text-muted" data-hero="fade">
          <span>{{ ui.hero.portfolio }} — {{ year }}</span>
          <span>{{ ui.hero.scroll }} ↓</span>
        </div>
        <div class="hero-el h-px origin-left bg-line rtl:origin-right" data-hero="rule" />
        <div class="pt-4 md:pt-6">
          <!-- With a line of its own in the wordmark, the name stays the page's heading. -->
          <h1 v-if="site.heroLine" class="sr-only">{{ site.name }}, {{ site.role }}</h1>
          <HeroName
            ref="nameRef"
            class="hero-el"
            :as="site.heroLine ? 'p' : 'h1'"
            :text="site.heroLine || site.name"
          />
        </div>
      </div>
    </div>
  </section>
</template>
