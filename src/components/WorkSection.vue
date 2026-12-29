<script setup>
import { ref } from 'vue'
import { site, ui } from '../data/site'
import { useReveal } from '../composables/useReveal'
import SectionHeader from './SectionHeader.vue'
import ProjectCase from './ProjectCase.vue'
import IconArrow from './IconArrow.vue'

const root = ref(null)
useReveal(root)

const pad = (n) => String(n).padStart(2, '0')
const external = (href) => (/^https?:/.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})
</script>

<template>
  <section id="work" ref="root" class="container-x pt-28 md:pt-40 lg:pt-48">
    <SectionHeader index="02" :title="ui.work.title">{{ ui.work.note }}</SectionHeader>

    <div class="mt-14 flex items-start gap-3 md:mt-24 md:gap-5">
      <h3 class="type-display text-[clamp(2.75rem,8vw,8.5rem)] leading-[0.92]" data-reveal="lines">
        {{ ui.work.title }}
      </h3>
      <span class="type-label pt-1 text-accent-ink md:pt-3" data-reveal="fade" data-delay="0.3">
        ({{ pad(site.projects.length) }})
      </span>
    </div>

    <div class="mt-14 space-y-28 md:mt-24 md:space-y-44">
      <ProjectCase v-for="(project, i) in site.projects" :key="project.title" :project="project" :index="i + 1" />
    </div>

    <div v-if="site.archive.length" class="mt-28 md:mt-44">
      <h3 class="type-label text-muted" data-reveal="fade">{{ ui.work.archive }}</h3>

      <ul class="group/list mt-6 border-t border-line" data-reveal="stagger">
        <li v-for="(item, i) in site.archive" :key="item.title" class="border-b border-line">
          <!-- A row links out only once the project has a public address. -->
          <component
            :is="item.href ? 'a' : 'div'"
            :href="item.href || undefined"
            v-bind="external(item.href)"
            class="group grid grid-cols-12 items-baseline gap-x-6 py-5 transition-opacity duration-500 group-hover/list:opacity-40 hover:opacity-100! md:py-6"
          >
            <span class="type-label col-span-2 tabular-nums text-muted md:col-span-1">
              {{ pad(site.projects.length + i + 1) }}
            </span>

            <span class="col-span-9 md:col-span-8 md:grid md:grid-cols-8 md:items-baseline md:gap-x-6">
              <span
                class="block text-xl font-[540] tracking-[-0.02em] transition-transform duration-700 ease-expo group-hover:translate-x-2 md:col-span-4 md:text-2xl rtl:group-hover:-translate-x-2"
              >
                {{ item.title }}
              </span>
              <span v-if="item.summary" class="mt-1 block text-muted md:col-span-4 md:mt-0">{{ item.summary }}</span>
              <span class="type-label mt-1.5 block text-muted md:hidden">{{ item.type }}</span>
            </span>

            <span class="type-label hidden text-muted md:col-span-2 md:block">{{ item.type }}</span>

            <span v-if="item.href" class="col-span-1 justify-self-end text-lg">
              <IconArrow swap />
            </span>
          </component>
        </li>
      </ul>
    </div>
  </section>
</template>
