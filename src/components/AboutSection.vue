<script setup>
import { ref } from 'vue'
import { site, ui } from '../data/site'
import { gsap, SplitText } from '../lib/gsap'
import { useReveal } from '../composables/useReveal'
import SectionHeader from './SectionHeader.vue'

const root = ref(null)
const statement = ref(null)

const decimals = (value) => (String(value).split('.')[1] || '').length

useReveal(root, ({ reduced, q }) => {
  if (reduced) return

  // The statement lights up word by word, paced by the scroll.
  const split = SplitText.create(statement.value, { type: 'words' })
  gsap.fromTo(
    split.words,
    { opacity: 0.16 },
    {
      opacity: 1,
      ease: 'none',
      stagger: 0.12,
      scrollTrigger: { trigger: statement.value, start: 'top 82%', end: 'bottom 50%', scrub: 0.5 },
    },
  )

  // Figures count up once, when they arrive.
  q('[data-count]').forEach((el) => {
    const end = Number(el.dataset.count)
    const places = decimals(el.dataset.count)
    const counter = { value: 0 }
    el.textContent = (0).toFixed(places)
    gsap.to(counter, {
      value: end,
      duration: 1.8,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      onUpdate: () => (el.textContent = counter.value.toFixed(places)),
    })
  })
})
</script>

<template>
  <section id="about" ref="root" class="container-x pt-28 md:pt-40 lg:pt-48">
    <SectionHeader index="01" :title="ui.about.title">{{ site.role }}</SectionHeader>

    <p
      ref="statement"
      class="type-display mt-14 max-w-[24ch] text-[clamp(2rem,4.9vw,5.25rem)] leading-[1.03] md:mt-24 rtl:max-w-[30ch]"
    >
      {{ site.about.statement }}
    </p>

    <dl class="mt-20 grid grid-cols-2 gap-x-6 gap-y-12 md:mt-32 lg:grid-cols-4" data-reveal="stagger">
      <div
        v-for="stat in site.about.stats"
        :key="stat.label"
        class="flex flex-col-reverse justify-end border-t border-line pt-5"
      >
        <dt class="type-label mt-3 max-w-[22ch] text-muted">{{ stat.label }}</dt>
        <!-- Figures read left to right in every language. -->
        <dd class="type-display text-[clamp(2.25rem,5vw,4.75rem)] leading-none! tabular-nums">
          <bdi dir="ltr">
            <span :data-count="stat.value">{{ stat.value }}</span
            ><span class="text-accent-ink">{{ stat.suffix }}</span>
          </bdi>
        </dd>
      </div>
    </dl>
  </section>
</template>
