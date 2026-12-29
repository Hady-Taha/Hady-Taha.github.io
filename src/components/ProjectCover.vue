<script setup>
/**
 * Generative cover art for a project, drawn in SVG and gently animated while
 * on screen. Four compositions share one palette so the showcase reads as a
 * set. Motion speeds up a little while the card is hovered (`active`).
 */
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/gsap'
import { appReady } from '../lib/ready'

const props = defineProps({
  variant: { type: String, default: 'orbit' }, // 'orbit' | 'bars' | 'flow' | 'stack'
  active: Boolean,
})

const INK = '#131312'
const BONE = '#EDEBE5'
const PAPER = '#E3E0D8'
const EMBER = '#F0481F'
const MOSS = '#1B1C19'

/* orbit ------------------------------------------------------------------ */
const TILT = 0.4
const rings = [120, 205, 300, 410, 535, 675, 830, 1000]
const dots = [
  { ring: 1, angle: 0.6, speed: 0.9, r: 9 },
  { ring: 3, angle: 2.5, speed: 0.5, r: 19, accent: true },
  { ring: 4, angle: 4.4, speed: 0.38, r: 7 },
  { ring: 6, angle: 5.7, speed: 0.22, r: 12 },
]

/* bars ------------------------------------------------------------------- */
const BAR_COUNT = 44
const BAR_BASE = 800
const BAR_ACCENT = 29
const bars = Array.from({ length: BAR_COUNT }, (_, i) => 110 + (i * 1380) / (BAR_COUNT - 1) - 7)
const barHeight = (i, t) =>
  70 +
  430 *
    Math.pow(0.5 + 0.5 * Math.sin(i * 0.31 + t * 0.9), 1.4) *
    (0.55 + 0.45 * Math.sin(i * 0.13 - t * 0.5 + 1))

/* flow ------------------------------------------------------------------- */
const LINE_COUNT = 11
function flowPath(j, t) {
  const base = 150 + j * 70
  let d = ''
  for (let x = -40; x <= 1640; x += 40) {
    const y =
      base +
      (26 + j * 5) * Math.sin(x * 0.0041 + j * 0.45 + t) +
      14 * Math.sin(x * 0.0105 - t * 1.4 + j * 1.3)
    d += `${x === -40 ? 'M' : 'L'}${x} ${y.toFixed(1)}`
  }
  return d
}

/* stack ------------------------------------------------------------------ */
// Drawn back to front, so the top sheet is last.
const layers = [4, 3, 2, 1, 0].map((level) => {
  const cy = 330 + level * 85
  return {
    level,
    points: `800,${cy - 120} 1160,${cy} 800,${cy + 120} 440,${cy}`,
    fill: level === 0 ? BONE : level === 2 ? EMBER : MOSS,
    stroke: level === 0 || level === 2 ? 'none' : BONE,
  }
})

/* animation --------------------------------------------------------------- */
const svg = ref(null)
const motion = { speed: 1 }
let parts = []
let time = { orbit: 0, bars: 2.2, flow: 0.8, stack: 0.4 }[props.variant] ?? 0
let inView = false
let trigger

const draw = {
  orbit(t) {
    parts.forEach((el, i) => {
      const dot = dots[i]
      const radius = rings[dot.ring]
      const angle = dot.angle + t * dot.speed
      el.setAttribute('cx', (Math.cos(angle) * radius).toFixed(1))
      el.setAttribute('cy', (Math.sin(angle) * radius * TILT).toFixed(1))
    })
  },
  bars(t) {
    parts.forEach((el, i) => {
      const h = barHeight(i, t)
      el.setAttribute('y', (BAR_BASE - h).toFixed(1))
      el.setAttribute('height', h.toFixed(1))
    })
  },
  flow(t) {
    parts.forEach((el, j) => el.setAttribute('d', flowPath(j, t)))
  },
  stack(t) {
    // The sheets breathe apart and back together.
    const spread = 9 * Math.sin(t * 1.1)
    parts.forEach((el, i) => {
      el.setAttribute('transform', `translate(0 ${((layers[i].level - 2) * spread).toFixed(1)})`)
    })
  },
}

function tick(_time, deltaMs) {
  if (!inView) return
  time += (Math.min(deltaMs, 64) / 1000) * motion.speed
  draw[props.variant]?.(time)
}

watch(
  () => props.active,
  (active) => gsap.to(motion, { speed: active ? 3.2 : 1, duration: 0.9, ease: 'power2.out' }),
)

onMounted(() => {
  parts = [...svg.value.querySelectorAll('[data-part]')]
  draw[props.variant]?.(time) // a composed still frame, even with motion off

  appReady.then(() => {
    if (prefersReducedMotion() || !svg.value) return
    trigger = ScrollTrigger.create({
      trigger: svg.value,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => (inView = self.isActive),
    })
    gsap.ticker.add(tick)
  })
})

onBeforeUnmount(() => {
  trigger?.kill()
  gsap.ticker.remove(tick)
})
</script>

<template>
  <svg
    ref="svg"
    class="block size-full"
    viewBox="0 0 1600 1000"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    <template v-if="variant === 'orbit'">
      <rect width="1600" height="1000" :fill="INK" />
      <g transform="translate(800 500) rotate(-16)">
        <ellipse
          v-for="(radius, i) in rings"
          :key="radius"
          :rx="radius"
          :ry="radius * TILT"
          fill="none"
          :stroke="BONE"
          stroke-width="1.5"
          :stroke-opacity="0.62 - i * 0.06"
          vector-effect="non-scaling-stroke"
        />
        <circle r="46" :fill="BONE" />
        <circle
          v-for="(dot, i) in dots"
          :key="i"
          data-part
          :r="dot.r"
          :fill="dot.accent ? EMBER : BONE"
        />
      </g>
    </template>

    <template v-else-if="variant === 'bars'">
      <rect width="1600" height="1000" :fill="PAPER" />
      <g :stroke="INK" stroke-opacity="0.12" vector-effect="non-scaling-stroke">
        <path d="M0 320H1600M0 480H1600M0 640H1600" />
      </g>
      <rect
        v-for="(x, i) in bars"
        :key="i"
        data-part
        :x="x"
        width="14"
        :fill="i === BAR_ACCENT ? EMBER : INK"
      />
      <path d="M0 800H1600" :stroke="INK" stroke-width="1.5" vector-effect="non-scaling-stroke" />
    </template>

    <template v-else-if="variant === 'flow'">
      <rect width="1600" height="1000" :fill="EMBER" />
      <circle cx="1010" cy="320" r="92" :fill="BONE" />
      <path
        v-for="j in LINE_COUNT"
        :key="j"
        data-part
        fill="none"
        :stroke="INK"
        stroke-width="2.25"
        vector-effect="non-scaling-stroke"
      />
    </template>

    <template v-else>
      <rect width="1600" height="1000" :fill="MOSS" />
      <polygon
        v-for="layer in layers"
        :key="layer.level"
        data-part
        :points="layer.points"
        :fill="layer.fill"
        :stroke="layer.stroke"
        stroke-width="1.5"
        stroke-opacity="0.55"
        stroke-linejoin="round"
        vector-effect="non-scaling-stroke"
      />
    </template>
  </svg>
</template>
