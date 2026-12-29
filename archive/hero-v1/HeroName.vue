<script setup>
/**
 * The hero wordmark: a name or a short line, set as large as the page allows.
 *
 * It is made of variable-font units whose weight and width are driven every
 * frame. Left alone, a slow wave travels through the line. Bring a pointer
 * close and the units beneath it swell while the rest thin out, like a lens.
 * Every row is justified, so the block spans the page however the units move.
 *
 * In Latin script each letter is a unit. Arabic letters join, and splitting
 * them would break the word, so there each whole word is one unit.
 *
 * The words are spread over as few rows as it takes to reach a comfortable
 * size, split so the rows come out close in length. Any text works without
 * touching the CSS.
 */
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { gsap, ScrollTrigger } from '../lib/gsap'

const props = defineProps({
  text: { type: String, required: true },
  // The element to render: a heading when the line is the page's title.
  as: { type: String, default: 'h1' },
})

const REST = { wght: 530, wdth: 100 } // the state the line is measured and fitted in
const WAVE = { wght: [350, 720], wdth: [93, 108] } // idle: trough to crest
const LENS = { wght: [300, 900], wdth: [88, 125] } // pointer: far to near
const THIN = { wght: 220, wdth: 84 } // where the intro starts from
const WORD_GAP = 0.3 // em between words on a row (matches the CSS below)
const FILL = 0.97 // share of the width the widest row occupies at rest
const MAX_ROWS = 4
const MIN_SIZE = 44 // px: below this the line stops being a statement
const LOOSE = 0.7 // a row shorter than this share of the widest is not justified

const el = ref(null)

// Arabic and related joined scripts.
const joined = computed(() => /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(props.text))

const words = computed(() => {
  const list = props.text.trim().split(/\s+/)
  return joined.value ? list.map((word) => [word]) : list.map((word) => [...word.toUpperCase()])
})

// Which words sit on which row. One row until the line has been measured.
const rows = ref([words.value.map((_, w) => w)])

// Capitals sit tight; Arabic needs room for its tails and marks.
const leading = computed(() => (joined.value ? 1.24 : 0.84))
// How far the lens reaches and how quickly the wave's phase moves, per unit.
const reachFactor = computed(() => (joined.value ? 1.7 : 0.85))
const phaseStep = computed(() => (joined.value ? 1.9 : 0.62))

/*
 * Kashida: Arabic widens a word by elongating the stroke between two joined
 * letters (the tatweel character), not by spacing letters apart. When a row
 * has spare width, its words are stretched this way so it still spans the page.
 */
const TATWEEL = '\u0640'
const RIGHT_JOINING = new Set([...'آأؤإاةدذرزوى']) // these never connect to the next letter
const ALEFS = new Set([...'اأإآ'])
const isLetter = (c) => /[\u0620-\u064A\u066E-\u06D3]/.test(c) && c !== 'ء' && c !== TATWEEL
const isMark = (c) => /[\u064B-\u065F\u0670]/.test(c)

/** Index where an elongation may be inserted (the last joined pair), or -1. */
function kashidaSlot(word) {
  const chars = [...word]
  for (let i = chars.length - 2; i >= 0; i--) {
    const a = chars[i]
    if (!isLetter(a) || RIGHT_JOINING.has(a)) continue
    let j = i + 1
    while (j < chars.length && isMark(chars[j])) j++
    if (j >= chars.length || !isLetter(chars[j])) continue
    if (a === 'ل' && ALEFS.has(chars[j])) continue // never split the lam-alef ligature
    return j
  }
  return -1
}

function stretch(word, slot, count) {
  const chars = [...word]
  chars.splice(slot, 0, TATWEEL.repeat(count))
  return chars.join('')
}

let units = [] // every unit, in reading order
let wordWidth = [] // natural width of each word, in em
let plans = [] // the best split of the words for 1, 2, ... rows
let tatweel = 0 // width of one elongation, in em
let fontSize = 0
let rowCount = 1
let visible = true
let clock = 0
let mix = 0 // 0 = idle wave, 1 = pointer lens
let frame = 0
let observer
let trigger
let animated = false
const state = { intro: 1 }
const pointer = { x: 0, y: 0, active: false }

const lerp = (a, b, t) => a + (b - a) * t
const settings = (wght, wdth) => `"wght" ${wght.toFixed(0)}, "wdth" ${wdth.toFixed(1)}`
const span = (from, to) => Array.from({ length: to - from }, (_, i) => from + i)
const rowWidth = (row) => row.reduce((sum, w) => sum + wordWidth[w], 0) + (row.length - 1) * WORD_GAP

/** Natural width of every word at rest, measured once at a known size. */
function measure() {
  const node = el.value
  node.style.fontSize = '100px'

  const glyphs = [...node.querySelectorAll('.hn-glyph')]
  units = []
  wordWidth = words.value.map((word, w) => {
    let width = 0
    word.forEach((text) => {
      const glyph = glyphs[units.length]
      width += glyph.parentElement.getBoundingClientRect().width
      units.push({
        el: glyph,
        word: w,
        i: units.length,
        text,
        slot: joined.value ? kashidaSlot(text) : -1,
        x: 0,
        y: 0,
        ...REST,
        applied: '',
      })
    })
    return width / 100
  })

  // How wide is one elongation in this font?
  tatweel = 0
  const sample = units.find((u) => u.slot > 0)
  if (sample) {
    const box = sample.el.parentElement
    const before = box.getBoundingClientRect().width
    sample.el.textContent = stretch(sample.text, sample.slot, 1)
    tatweel = (box.getBoundingClientRect().width - before) / 100
    sample.el.textContent = sample.text
  }

  plans = span(1, Math.min(wordWidth.length, MAX_ROWS) + 1).map(split)
}

/** Split the words over `count` rows so that the longest row is as short as possible. */
function split(count) {
  const total = wordWidth.length
  let best = null

  const walk = (start, left, taken) => {
    if (left === 1) {
      const candidate = [...taken, span(start, total)]
      const widths = candidate.map(rowWidth)
      const widest = Math.max(...widths)
      const spread = widths.reduce((sum, width) => sum + width * width, 0) // evenness breaks ties
      if (!best || widest < best.widest - 1e-6 || (widest < best.widest + 1e-6 && spread < best.spread)) {
        best = { rows: candidate, widths, widest, spread }
      }
      return
    }
    for (let end = start + 1; end <= total - left + 1; end++) {
      walk(end, left - 1, [...taken, span(start, end)])
    }
  }

  walk(0, count, [])
  return best
}

/** Height left for the line once the rest of the hero has taken what it needs. */
function roomFor(node) {
  const section = node.closest('section')
  if (!section) return window.innerHeight * 0.4

  node.style.display = 'none'
  section.style.minHeight = '0px'
  const rest = section.offsetHeight
  section.style.minHeight = ''
  node.style.display = ''

  return window.innerHeight - rest
}

/** Choose the rows and the largest font size that fits the width and the fold. */
async function fit() {
  const node = el.value
  if (!node || !plans.length) return

  const width = node.parentElement.clientWidth * FILL
  const room = roomFor(node)
  const lead = leading.value
  // Large enough to carry the hero; past this, more rows are not worth it.
  const comfort = Math.max(72, width * 0.085)

  const options = plans.map((plan) => {
    const byWidth = width / plan.widest
    const byHeight = room / (lead * plan.rows.length)
    // A row far shorter than the others cannot be justified, so it costs.
    const even = Math.min(...plan.widths) / plan.widest >= 0.6
    const score = Math.min(byWidth, Math.max(byHeight, MIN_SIZE)) * (even ? 1 : 0.8)
    return { plan, byWidth, byHeight, score }
  })
  const pick = options.find((o) => o.score >= comfort) || options.reduce((a, b) => (b.score > a.score ? b : a))
  const { plan } = pick

  // Prefer to fit above the fold, but never shrink into insignificance.
  const size = Math.min(pick.byWidth, Math.max(pick.byHeight, pick.byWidth * 0.5, MIN_SIZE))
  fontSize = Math.floor(size * 10) / 10
  rowCount = plan.rows.length
  node.style.fontSize = `${fontSize}px`

  if (rows.value.map((row) => row.length).join() !== plan.rows.map((row) => row.length).join()) {
    rows.value = plan.rows
    await nextTick()
    if (el.value !== node) return
    // Words that changed rows were rendered afresh: point the units at them.
    const glyphs = node.querySelectorAll('.hn-glyph')
    units.forEach((u, i) => {
      u.el = glyphs[i]
    })
  }

  node.querySelectorAll('.hn-row').forEach((row, r) => {
    row.classList.toggle('is-loose', !joined.value && plan.widths[r] / plan.widest < LOOSE)
  })

  // Spare width on a row of Arabic: elongate its words to take it up. The
  // elongations are handed out one at a time, widest word first, so a
  // remainder too small to share evenly is still used.
  const counts = new Map()
  if (tatweel) {
    plan.rows.forEach((row, r) => {
      const order = units
        .filter((u) => u.slot > 0 && row.includes(u.word))
        .sort((a, b) => wordWidth[b.word] - wordWidth[a.word])
      let left = Math.max(0, Math.floor((width / fontSize - plan.widths[r]) / tatweel))
      while (left > 0) {
        const before = left
        for (const u of order) {
          const have = counts.get(u) || 0
          // A word stretched past roughly double its width stops reading as a word.
          if (!left || (have + 1) * tatweel > wordWidth[u.word] * 1.25) continue
          counts.set(u, have + 1)
          left--
        }
        if (left === before) break
      }
    })
  }
  units.forEach((u) => {
    const count = counts.get(u) || 0
    const text = count ? stretch(u.text, u.slot, count) : u.text
    if (u.el.textContent !== text) u.el.textContent = text
  })

  locate()
}

/** Record each unit's resting centre. The lens measures against these. */
function locate() {
  const node = el.value
  units.forEach((u) => (u.el.style.fontVariationSettings = settings(REST.wght, REST.wdth)))
  const base = node.getBoundingClientRect()
  units.forEach((u) => {
    const r = u.el.parentElement.getBoundingClientRect()
    u.x = r.left + r.width / 2 - base.left
    u.y = r.top + r.height / 2 - base.top
  })
  // Back to wherever the animation had each unit, so nothing visibly snaps.
  units.forEach((u) => {
    u.applied = settings(u.wght, u.wdth)
    u.el.style.fontVariationSettings = u.applied
  })
}

function tick(_time, deltaMs) {
  if (!visible || !units.length) return

  const dt = Math.min(deltaMs, 64) / 1000
  clock += dt

  // How strongly the lens applies: full over the line, fading with distance above or below.
  let lens = 0
  let px = 0
  let py = 0
  if (pointer.active) {
    const base = el.value.getBoundingClientRect()
    px = pointer.x - base.left
    py = pointer.y - base.top
    const off = py < 0 ? -py : py > base.height ? py - base.height : 0
    lens = Math.exp(-((off / (fontSize * 1.15)) ** 2))
  }
  mix += (lens - mix) * (1 - Math.exp(-dt * 5))

  const follow = 1 - Math.exp(-dt * 9)
  const reach = fontSize * reachFactor.value
  const step = phaseStep.value

  for (const u of units) {
    const crest = 0.5 + 0.5 * Math.sin(clock * 1.1 - u.i * step)
    let wght = lerp(WAVE.wght[0], WAVE.wght[1], crest)
    let wdth = lerp(WAVE.wdth[0], WAVE.wdth[1], crest)

    if (mix > 0.001) {
      const dx = (px - u.x) / reach
      const dy = rowCount > 1 ? (py - u.y) / (fontSize * 0.8) : 0
      const near = Math.exp(-(dx * dx + dy * dy))
      wght = lerp(wght, lerp(LENS.wght[0], LENS.wght[1], near), mix)
      wdth = lerp(wdth, lerp(LENS.wdth[0], LENS.wdth[1], near), mix)
    }

    wght = lerp(THIN.wght, wght, state.intro)
    wdth = lerp(THIN.wdth, wdth, state.intro)

    u.wght += (wght - u.wght) * follow
    u.wdth += (wdth - u.wdth) * follow

    const value = settings(u.wght, u.wdth)
    if (value !== u.applied) {
      u.el.style.fontVariationSettings = value
      u.applied = value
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

function refit() {
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(fit)
}

/**
 * Measure, fit and (unless `animate` is false) start the living type.
 * Resolves once the rows are in place, so an intro can be built on them.
 */
async function setup({ animate = true } = {}) {
  measure()
  await fit()
  if (!el.value) return

  observer = new ResizeObserver(refit)
  observer.observe(el.value.parentElement)
  window.addEventListener('resize', refit)

  if (!animate) {
    el.value.classList.add('is-revealed')
    return
  }

  animated = true
  trigger = ScrollTrigger.create({
    trigger: el.value,
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => (visible = self.isActive),
  })
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  document.documentElement.addEventListener('pointerleave', onPointerGone)
  window.addEventListener('blur', onPointerGone)
  gsap.ticker.add(tick)
}

/** Units rise from behind a mask and fill out from thin to full. */
function intro() {
  const node = el.value
  state.intro = 0
  units.forEach((u) => {
    u.wght = THIN.wght
    u.wdth = THIN.wdth
  })

  return gsap
    .timeline({ onComplete: () => node.classList.add('is-revealed') })
    .fromTo(
      units.map((u) => u.el),
      { yPercent: 118 },
      {
        yPercent: 0,
        duration: 1.5,
        ease: 'expo.out',
        // A long line should not take longer to arrive than a short one.
        stagger: joined.value ? 0.12 : Math.min(0.05, 0.6 / units.length),
      },
      0,
    )
    .to(state, { intro: 1, duration: 2.1, ease: 'power2.inOut' }, 0.15)
}

defineExpose({ setup, intro })

onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  observer?.disconnect()
  window.removeEventListener('resize', refit)
  if (!animated) return
  trigger?.kill()
  gsap.ticker.remove(tick)
  window.removeEventListener('pointermove', onPointerMove)
  document.documentElement.removeEventListener('pointerleave', onPointerGone)
  window.removeEventListener('blur', onPointerGone)
})
</script>

<template>
  <!-- The units are decoration; the text itself is read from the hidden span. -->
  <component :is="as" ref="el" class="hero-name" :class="{ 'is-joined': joined }" :dir="joined ? 'rtl' : 'ltr'">
    <span class="sr-only">{{ text }}</span>
    <span v-for="(row, r) in rows" :key="r" class="hn-row" aria-hidden="true">
      <span v-for="w in row" :key="w" class="hn-word">
        <span v-for="(unit, u) in words[w]" :key="u" class="hn-char">
          <span class="hn-glyph">{{ unit }}</span>
        </span>
      </span>
    </span>
  </component>
</template>

<style>
.hero-name {
  line-height: 0.84;
  white-space: nowrap;
  cursor: default;
  user-select: none;
  -webkit-user-select: none;
}

.hero-name.is-joined {
  line-height: 1.24;
}

/* Each row is justified on its own, edge to edge. */
.hn-row {
  display: flex;
  justify-content: space-between;
}

.hn-row.is-loose {
  justify-content: flex-start;
}

/* Words are only a grouping: their units belong to the row. */
.hn-word {
  display: contents;
}

.hn-word + .hn-word .hn-char:first-child {
  margin-inline-start: 0.3em;
}

.hn-char {
  display: block;
  flex: none;
  /* Mask for the intro: open above and to the sides, closed at the bottom. */
  clip-path: inset(-0.2em -0.15em 0 -0.15em);
}

.hero-name.is-revealed .hn-char {
  clip-path: none;
}

.hn-glyph {
  display: block;
  font-variation-settings: "wght" 530, "wdth" 100;
}
</style>
