<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { site, ui } from '../data/site'
import { gsap, ScrollTrigger, SplitText, hasFinePointer, prefersReducedMotion } from '../lib/gsap'
import { appReady } from '../lib/ready'
import { scrollToTarget } from '../lib/scroll'
import IconArrow from './IconArrow.vue'

const root = ref(null)
const lift = ref(null)
const title = ref(null)
const statement = ref(null)

/*
 * The statement is set word by word, so some words can sit back and each can
 * answer the pointer. It always closes on a full stop in the accent colour:
 * the line's own mark, or one added for it.
 *
 * A "|" in the line marks the only places it may break, for a sentence whose
 * lines should follow its phrases. Without any, it may break between any words.
 */
const quiet = new Set((site.heroQuiet || []).map((word) => word.toLowerCase()))
const accent = new Set((site.heroAccent || []).map((word) => word.toLowerCase()))
const tone = (word) => (accent.has(word) ? ' is-accent' : quiet.has(word) ? ' is-quiet' : '')
const phrases = (site.heroLine || site.name)
  .split('|')
  .map((phrase) => phrase.trim().split(/\s+/).filter(Boolean))
  .filter((phrase) => phrase.length)
const wordCount = phrases.flat().length

// Written out as markup once: the line splitter rebuilds this element, so it
// is better left out of Vue's hands.
const escape = (text) => text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])
let placed = 0
const titleHtml = phrases
  .map((phrase) => {
    const words = phrase
      .map((raw) => {
        const last = ++placed === wordCount
        const mark = last ? (raw.match(/[.!?؟…]$/)?.[0] ?? '') : ''
        const text = mark ? raw.slice(0, -1) : raw
        const stop = last ? `<span class="hero-stop">${escape(mark || '.')}</span>` : ''
        return `<span class="hero-word${tone(text.toLowerCase())}">${escape(text)}${stop}</span>`
      })
      .join(' ')
    return phrases.length > 1 ? `<span class="hero-phrase">${words}</span>` : words
  })
  .join(' ')

const THIN = 240 // the weight the statement grows from as it arrives
const LIFT = 170 // how much heavier a word becomes under the pointer
const REACH = 0.5 // em: how far around the pointer that pull is felt

let ctx
let units = [] // each word and the box it rests in
let base = 540
let size = 0
let live = false // the pointer takes over once the arrival has played
let visible = true
let listening = false
const pointer = { x: 0, y: 0, active: false }

/** Measure every word at rest, from the statement's own corner. */
function collect() {
  const node = title.value
  const origin = node.getBoundingClientRect()
  const style = getComputedStyle(node)
  base = parseFloat(style.fontWeight) || 540
  size = parseFloat(style.fontSize)
  units = [...node.querySelectorAll('.hero-word')].map((el) => {
    const box = el.getBoundingClientRect()
    return {
      el,
      left: box.left - origin.left,
      right: box.right - origin.left,
      // The letters fill less than the line they sit on: trim to them, so the
      // pointer has to be on a line to move it.
      top: box.top - origin.top + box.height * 0.22,
      bottom: box.bottom - origin.top - box.height * 0.12,
      weight: base,
      applied: base,
    }
  })
}

/** Words near the pointer put on weight; the rest ease back to rest. */
function tick(_time, deltaMs) {
  if (!live || !visible || !units.length) return

  const follow = 1 - Math.exp((-Math.min(deltaMs, 64) / 1000) * 9)
  const reach = size * REACH
  let px = 0
  let py = 0
  if (pointer.active) {
    const origin = title.value.getBoundingClientRect()
    px = pointer.x - origin.left
    py = pointer.y - origin.top
  }

  for (const unit of units) {
    let target = base
    if (pointer.active) {
      // Distance to the word's box, so a long word answers along its whole length.
      const dx = Math.max(unit.left - px, 0, px - unit.right) / reach
      const dy = Math.max(unit.top - py, 0, py - unit.bottom) / reach
      target += LIFT * Math.exp(-(dx * dx + dy * dy))
    }
    unit.weight += (target - unit.weight) * follow
    const value = Math.round(unit.weight)
    if (value !== unit.applied) {
      unit.el.style.fontWeight = value
      unit.applied = value
    }
  }
}

function onPointerMove(e) {
  if (e.pointerType === 'touch') return
  pointer.x = e.clientX
  pointer.y = e.clientY
  pointer.active = true
}

function onPointerGone() {
  pointer.active = false
}

onMounted(() => {
  appReady.then(() => {
    if (!root.value || prefersReducedMotion()) return

    ctx = gsap.context(() => {
      // The statement arrives first; the rule draws and the rest settles under it.
      gsap
        .timeline({ delay: 0.15 })
        .from('[data-hero="rule"]', { scaleX: 0, duration: 1.8, ease: 'expo.out' }, 0.45)
        .from('[data-hero="fade"]', { autoAlpha: 0, y: 18, duration: 1.2, stagger: 0.1 }, 0.55)

      SplitText.create(title.value, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'split-line',
        autoSplit: true,
        aria: 'none',
        onSplit: (split) => {
          collect()
          // Lines rise from behind a mask and fill out from thin; the full stop lands last.
          return gsap
            .timeline({ delay: 0.15, onComplete: () => (live = true) })
            .from(split.lines, { yPercent: 112, duration: 1.5, ease: 'expo.out', stagger: 0.12 }, 0)
            .from(
              units.map((unit) => unit.el),
              { fontWeight: THIN, duration: 1.9, ease: 'power2.inOut', stagger: 0.05 },
              0,
            )
            .from(title.value.querySelector('.hero-stop'), { scale: 0, duration: 0.9, ease: 'back.out(2.6)' }, 1.15)
        },
      })

      SplitText.create(statement.value, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'split-line',
        autoSplit: true,
        aria: 'none',
        onSplit: (split) =>
          gsap.from(split.lines, { yPercent: 108, duration: 1.4, ease: 'expo.out', stagger: 0.09, delay: 0.85 }),
      })

      // Scrolling on, the statement leaves a little ahead of the page and dims.
      gsap.to(lift.value, {
        yPercent: -14,
        opacity: 0.3,
        ease: 'none',
        scrollTrigger: { trigger: root.value, start: 'top top', end: 'bottom top', scrub: true },
      })

      ScrollTrigger.create({
        trigger: root.value,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => (visible = self.isActive),
      })
    }, root.value)

    if (hasFinePointer()) {
      listening = true
      window.addEventListener('pointermove', onPointerMove, { passive: true })
      document.documentElement.addEventListener('pointerleave', onPointerGone)
      window.addEventListener('blur', onPointerGone)
      gsap.ticker.add(tick)
    }
  })
})

onBeforeUnmount(() => {
  ctx?.revert()
  if (!listening) return
  gsap.ticker.remove(tick)
  window.removeEventListener('pointermove', onPointerMove)
  document.documentElement.removeEventListener('pointerleave', onPointerGone)
  window.removeEventListener('blur', onPointerGone)
})
</script>

<template>
  <section id="top" ref="root" class="relative flex min-h-svh flex-col">
    <!-- Vertical space is tied to the viewport's height, so a short laptop screen still shows it all. -->
    <div class="container-x flex flex-1 flex-col pb-5 pt-[clamp(5.5rem,13svh,8rem)] md:pb-7">
      <!-- The statement, centred in whatever height the rest leaves it. -->
      <div ref="lift" class="flex flex-1 flex-col justify-center py-[clamp(1.5rem,5svh,4rem)]">
        <!-- With a line of its own as the statement, the name stays the page's heading. -->
        <h1 v-if="site.heroLine" class="sr-only">{{ site.name }}, {{ site.role }}</h1>
        <component
          :is="site.heroLine ? 'p' : 'h1'"
          ref="title"
          class="hero-el hero-title type-display tracking-[-0.045em]"
          v-html="titleHtml"
        />
      </div>

      <!-- Who is speaking, and what to do next. -->
      <div class="grid grid-cols-12 items-end gap-x-6 gap-y-8">
        <p
          ref="statement"
          class="hero-el type-lede col-span-12 max-w-[36em] text-pretty text-[clamp(1.1875rem,1.75vw,1.75rem)] font-[470] leading-[1.3] tracking-[-0.015em] lg:col-span-6"
        >
          {{ site.tagline }}
        </p>

        <div class="hero-el col-span-12 flex flex-wrap gap-3 lg:col-span-6 lg:justify-end" data-hero="fade">
          <a href="#contact" class="btn btn-solid group" @click.prevent="scrollToTarget('#contact')">
            {{ ui.hero.contact }}
            <IconArrow swap />
          </a>
          <a href="#work" class="btn btn-line" @click.prevent="scrollToTarget('#work')">{{ ui.hero.work }}</a>
        </div>
      </div>

      <!-- The facts, as a quiet baseline. -->
      <div class="mt-[clamp(1.5rem,4svh,2.5rem)]">
        <div class="hero-el h-px origin-left bg-line rtl:origin-right" data-hero="rule" />
        <div class="hero-el type-label flex items-end justify-between gap-6 pt-4 text-muted" data-hero="fade">
          <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 sm:flex sm:gap-x-10">
            <div class="contents sm:flex sm:gap-3">
              <dt>{{ ui.hero.role }}</dt>
              <dd class="text-fg">{{ site.role }}</dd>
            </div>
            <div class="contents sm:flex sm:gap-3">
              <dt>{{ ui.hero.experience }}</dt>
              <dd class="text-fg">{{ site.experienceLength }}</dd>
            </div>
          </dl>

          <a
            href="#about"
            class="inline-flex flex-none items-center gap-2 transition-colors duration-500 hover:text-fg"
            @click.prevent="scrollToTarget('#about')"
          >
            {{ ui.hero.scroll }}
            <span class="hero-cue" aria-hidden="true">↓</span>
          </a>
        </div>
      </div>
    </div>
  </section>
</template>

<style>
/*
 * The statement is sized to the width and held back by the height, so a short
 * screen still shows the whole hero. Each layout also limits the measure in
 * ems, which fixes where the lines break whatever the size:
 *
 *   wide screens  two lines    Building Technology That / Moves Businesses Forward.
 *   tablets       three lines  Building Technology / That Moves / Businesses Forward.
 *   phones        five lines of a word or two while the height lets them be
 *                 set large, and the tablet's three lines when it does not.
 *
 * The figures are tuned to this sentence. Retune them if it changes.
 */
.hero-title {
  /* The largest five-line size that leaves the rest of the hero in view. */
  --fit: calc(17.5svh - 4.45rem);
  /* A switch: far above zero on a tall phone, far below it on a short one. */
  --tall: calc((var(--fit) - 11vw) * 99999);
  max-inline-size: clamp(6.6em, calc(var(--tall) * -1), 10.4em);
  font-size: clamp(9.2vw, var(--tall), min(14vw, var(--fit)));
  line-height: 0.98;
  text-wrap: balance;
}

/*
 * Arabic needs taller lines, and its sentence breaks only between its phrases
 * (the "|" marks in the content), so the same three sizes give:
 *
 *   wide screens  two lines    حلولًا تقنية تبدأ من فكرتك / وتنمو مع طموحك.
 *   tablets       three lines  حلولًا تقنية / تبدأ من فكرتك / وتنمو مع طموحك.
 *   phones        four lines while the height lets them be set large, and
 *                 the tablet's three when it does not.
 */
.hero-title:lang(ar) {
  --fit: calc(16.3svh - 4.2rem);
  --tall: calc((var(--fit) - 11.4vw) * 99999);
  max-inline-size: clamp(7.6em, calc(var(--tall) * -1), 9.4em);
  font-size: clamp(max(1.75rem, min(9.6vw, 21.7svh - 5.6rem)), var(--tall), min(12.8vw, var(--fit)));
}

@media (min-width: 40rem) {
  .hero-title {
    max-inline-size: 10.4em;
    font-size: clamp(2.75rem, min(9.2vw, 30.6svh - 6.7rem), 6rem);
  }

  .hero-title:lang(ar) {
    max-inline-size: 9.4em;
    font-size: clamp(2.75rem, min(9.6vw, 22.7svh - 5rem), 6.25rem);
  }
}

@media (min-width: 64rem) {
  .hero-title {
    max-inline-size: 13.4em;
    font-size: clamp(3.25rem, min(6.9vw, 46svh - 7.9rem), 8.5rem);
  }

  .hero-title:lang(ar) {
    max-inline-size: 12.9em;
    font-size: clamp(3rem, min(7.1vw, 33.5svh - 6.3rem), 8.8rem);
  }
}

/* A word may swell under the pointer; it must not push the next one down a line. */
.hero-title .split-line {
  white-space: nowrap;
}

.hero-word {
  display: inline-block;
}

/* A phrase stays on one line. */
.hero-phrase {
  white-space: nowrap;
}

/* Connecting words sit back so the others carry the line. */
.hero-word.is-quiet {
  color: color-mix(in oklab, var(--fg) 46%, var(--bg));
}

/* The one word the statement turns on, in the accent colour. */
.hero-word.is-accent {
  color: var(--accent);
}

.hero-stop {
  display: inline-block;
  color: var(--accent);
  transform-origin: 50% 82%;
}

.hero-cue {
  display: inline-block;
  animation: hero-cue 2.4s var(--expo) infinite;
}

@keyframes hero-cue {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(0.3em);
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-cue {
    animation: none;
  }
}
</style>
