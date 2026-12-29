<script setup>
/** A small label that trails the pointer while it is over a project. */
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { cursor } from '../lib/cursor'
import { gsap, hasFinePointer, prefersReducedMotion } from '../lib/gsap'
import IconArrow from './IconArrow.vue'

const el = ref(null)
const enabled = hasFinePointer()

let xTo
let yTo

function move(e) {
  xTo(e.clientX)
  yTo(e.clientY)
}

onMounted(() => {
  if (!enabled) return
  const duration = prefersReducedMotion() ? 0 : 0.5
  gsap.set(el.value, { scale: 0.5, autoAlpha: 0 })
  xTo = gsap.quickTo(el.value, 'x', { duration, ease: 'power3.out' })
  yTo = gsap.quickTo(el.value, 'y', { duration, ease: 'power3.out' })
  window.addEventListener('pointermove', move, { passive: true })
})

watch(
  () => cursor.visible,
  (visible) => {
    if (!enabled) return
    gsap.to(el.value, {
      scale: visible ? 1 : 0.5,
      autoAlpha: visible ? 1 : 0,
      duration: visible ? 0.55 : 0.25,
      ease: visible ? 'back.out(1.7)' : 'power2.in',
      overwrite: 'auto',
    })
  },
)

onBeforeUnmount(() => window.removeEventListener('pointermove', move))
</script>

<template>
  <div
    v-if="enabled"
    ref="el"
    class="pointer-events-none invisible fixed left-0 top-0 z-[80] origin-top-left"
    aria-hidden="true"
  >
    <span
      class="type-label ml-4 mt-4 flex h-9 items-center gap-2 whitespace-nowrap rounded-full bg-accent px-4 text-[#121211]"
    >
      {{ cursor.label }}
      <IconArrow />
    </span>
  </div>
</template>
