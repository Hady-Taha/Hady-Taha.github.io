<script setup>
import { ref } from 'vue'
import { site, ui } from '../data/site'
import { ScrollTrigger } from '../lib/gsap'
import { useReveal } from '../composables/useReveal'
import SectionHeader from './SectionHeader.vue'

const root = ref(null)
const open = ref(0) // the most recent role starts expanded

useReveal(root)

function toggle(i) {
  open.value = open.value === i ? -1 : i
}

// The page got taller or shorter: let scroll-driven animation re-measure.
function onPanelSettled(e) {
  if (e.propertyName === 'grid-template-rows') ScrollTrigger.refresh()
}
</script>

<template>
  <section id="experience" ref="root" class="container-x pt-28 md:pt-40 lg:pt-48">
    <SectionHeader index="03" :title="ui.experience.title">{{ site.experienceNote }}</SectionHeader>

    <div class="mt-14 grid grid-cols-12 gap-x-6 gap-y-14 md:mt-24">
      <div class="col-span-12 lg:col-span-4">
        <h3 class="type-display max-w-[14ch] text-[clamp(2rem,3.9vw,3.75rem)]" data-reveal="lines">
          {{ site.experienceHeadline }}
        </h3>
      </div>

      <div class="col-span-12 lg:col-span-7 lg:col-start-6">
        <ol class="border-t border-line" data-reveal="stagger">
          <li v-for="(job, i) in site.experience" :key="i" class="border-b border-line">
            <h4>
              <button
                type="button"
                class="group flex w-full flex-col gap-x-6 gap-y-2 py-6 text-start md:flex-row md:items-baseline md:py-7"
                :aria-expanded="open === i"
                :aria-controls="`role-${i}`"
                @click="toggle(i)"
              >
                <span class="type-label shrink-0 tabular-nums text-muted md:w-32">{{ job.period }}</span>

                <span class="flex flex-1 items-start justify-between gap-6">
                  <span class="block">
                    <span
                      class="block text-xl font-[540] tracking-[-0.02em] transition-transform duration-700 ease-expo group-hover:translate-x-1.5 md:text-2xl rtl:group-hover:-translate-x-1.5"
                    >
                      {{ job.role }}
                    </span>
                    <span class="mt-1 block text-muted">
                      {{ [job.company, job.location].filter(Boolean).join(' · ') }}
                    </span>
                  </span>

                  <!-- Plus that folds into a minus when the row is open. -->
                  <span class="relative mt-2 block size-3.5 shrink-0" aria-hidden="true">
                    <span class="absolute left-0 top-1/2 h-px w-full bg-fg" />
                    <span
                      class="absolute left-0 top-1/2 h-px w-full bg-fg transition-transform duration-700 ease-expo"
                      :class="open === i ? 'rotate-0' : 'rotate-90'"
                    />
                  </span>
                </span>
              </button>
            </h4>

            <div
              :id="`role-${i}`"
              class="grid transition-[grid-template-rows] duration-700 ease-expo"
              :class="open === i ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'"
              :inert="open !== i"
              @transitionend="onPanelSettled"
            >
              <div class="overflow-hidden">
                <div
                  class="pb-8 transition-opacity duration-500 md:ps-38"
                  :class="open === i ? 'opacity-100 delay-150' : 'opacity-0'"
                >
                  <p class="max-w-[58ch] text-pretty text-lg/relaxed">{{ job.summary }}</p>
                  <ul class="mt-5 max-w-[62ch] space-y-2.5 text-muted">
                    <li v-for="point in job.highlights" :key="point" class="flex gap-4">
                      <span class="mt-[0.7em] h-px w-4 shrink-0 bg-accent" aria-hidden="true" />
                      <span class="text-pretty">{{ point }}</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </li>
        </ol>
      </div>
    </div>

    <!-- Education and teaching: a row of its own beneath the roles. -->
    <div v-if="site.education.length" class="mt-20 md:mt-32">
      <h3 class="type-label text-muted" data-reveal="fade">{{ ui.experience.education }}</h3>
      <ul class="mt-6 grid gap-x-6 gap-y-10 md:grid-cols-3" data-reveal="stagger">
        <li v-for="item in site.education" :key="item.title" class="border-t border-line pt-5">
          <p class="type-label text-accent-ink">{{ item.kind }}</p>
          <p class="mt-4 text-xl font-[540] tracking-[-0.02em] md:text-2xl">{{ item.title }}</p>
          <p v-if="item.place" class="mt-1 text-muted">{{ item.place }}</p>
          <p v-if="item.summary" class="mt-4 max-w-[44ch] text-pretty text-muted">{{ item.summary }}</p>
        </li>
      </ul>
    </div>
  </section>
</template>
