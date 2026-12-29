<script setup>
/**
 * One featured project, told in one screen: the cover, what the product is
 * in two sentences, then a headline fact, the key points and the stack or
 * live examples.
 *
 * The cover is animated artwork, or real screenshots when the project has
 * them: its own `image`, or up to two of its `examples`.
 */
import { computed, ref } from 'vue'
import { ui } from '../data/site'
import { hideCursor, showCursor } from '../lib/cursor'
import IconArrow from './IconArrow.vue'
import ProjectCover from './ProjectCover.vue'

const props = defineProps({
  project: { type: Object, required: true },
  index: { type: Number, required: true },
})

const hovered = ref(false)

// Caption colour that reads on each cover's own background.
const captionTone = {
  orbit: 'text-[#EDEBE5]',
  bars: 'text-[#131312]',
  flow: 'text-[#131312]',
  stack: 'text-[#EDEBE5]',
}

const pad = (n) => String(n).padStart(2, '0')

// A file from the public folder, wherever the site is served from.
const asset = (path) => import.meta.env.BASE_URL + path.replace(/^\//, '')

// An address as it is shown on the page, e.g. "example.com".
function hostOf(href) {
  try {
    return new URL(href).host.replace(/^www\./, '')
  } catch {
    return ''
  }
}

const shots = computed(() => {
  const { image, href, title, examples = [] } = props.project
  if (image) return [{ image, href, host: hostOf(href), name: title }]
  return examples
    .filter((example) => example.image)
    .slice(0, 6)
    .map((example) => ({ ...example, host: hostOf(example.href), name: hostOf(example.href) }))
})

// With screenshots each window is its own link; otherwise the whole cover is.
const coverLink = computed(() => (shots.value.length ? '' : props.project.href || ''))

// One window sits centred. Two overlap in a cascade on small screens and stand
// side by side, slightly stepped, on wide ones. Three to six form a wall.
const layout = computed(() => (shots.value.length > 2 ? 'wall' : shots.value.length === 2 ? 'pair' : 'single'))

// How wide the caption and the windows under it stand inside the frame. The
// widths leave room above and below for the drift the frame gives them on scroll.
const block = {
  single: 'w-[72%] md:w-[54%] lg:w-[50%]',
  pair: 'w-[88%] md:w-[90%]',
  wall: 'w-[86%] md:w-[78%] lg:w-[84%]',
}

const holder = {
  single: 'flex justify-center',
  pair: 'flex items-start justify-center',
  wall: 'grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-4 lg:gap-5',
}

const windowBar = {
  single: 'gap-2 px-2.5 py-1.5 text-[9px] md:px-3.5 md:py-2.5 md:text-[11px]',
  pair: 'gap-2 px-2.5 py-1.5 text-[9px] md:px-3.5 md:py-2.5 md:text-[11px]',
  wall: 'gap-1.5 px-2 py-1 text-[7px] md:px-2.5 md:py-1.5 md:text-[9px] lg:text-[10px]',
}

function shotLayout(i) {
  if (layout.value !== 'pair') return 'w-full'
  return i === 0
    ? 'w-[56%] md:w-[46%]'
    : 'z-10 -ms-[12%] mt-[16%] w-[56%] md:ms-[5%] md:mt-[5%] md:w-[46%]'
}

function enter(e, link) {
  hovered.value = true
  if (link && e.pointerType !== 'touch') showCursor(ui.work.view)
}

function leave() {
  hovered.value = false
  hideCursor()
}
</script>

<template>
  <article>
    <!-- The cover is a link only when the project has somewhere public to go. -->
    <component
      :is="coverLink ? 'a' : 'div'"
      :href="coverLink || undefined"
      :target="coverLink ? '_blank' : undefined"
      :rel="coverLink ? 'noopener noreferrer' : undefined"
      :aria-label="coverLink ? `${ui.work.view}: ${project.title}` : undefined"
      class="group block"
      @pointerenter="enter($event, coverLink)"
      @pointerleave="leave"
    >
      <!-- Frame: wipes open on scroll; what is inside drifts and settles. -->
      <div
        class="relative overflow-hidden rounded-[4px] bg-raised md:aspect-[16/9] lg:aspect-[2/1]"
        :class="layout === 'wall' ? 'aspect-[3/4]' : 'aspect-[6/5]'"
        data-reveal="clip"
      >
        <!-- Screenshots sit whole in plain windows on the neutral frame, so each
             product keeps its own colours and nothing of it is cropped away. -->
        <div v-if="shots.length" class="absolute inset-x-0 -inset-y-[7%] grid place-items-center" data-parallax>
          <div :class="block[layout]">
            <!-- The caption shares the windows' edges and travels with them, so it
                 never drifts into them or sits stranded in the frame's corners. -->
            <div class="type-label flex items-baseline justify-between gap-4 pb-3 text-fg md:pb-4">
              <span>{{ ui.work.figure }} {{ pad(index) }}</span>
              <span>{{ project.category }}</span>
            </div>
            <div :class="holder[layout]">
              <component
                :is="shot.href ? 'a' : 'div'"
                v-for="(shot, i) in shots"
                :key="shot.image"
                :href="shot.href || undefined"
                :target="shot.href ? '_blank' : undefined"
                :rel="shot.href ? 'noopener noreferrer' : undefined"
                :aria-label="shot.href ? `${ui.work.view}: ${shot.name}` : undefined"
                class="relative block shrink-0 overflow-hidden bg-white ring-1 ring-black/10 transition-transform duration-1200 ease-expo hover:z-20 hover:scale-[1.025]"
                :class="[
                  shotLayout(i),
                  layout === 'wall'
                    ? 'rounded-[5px] shadow-[0_16px_32px_-16px_rgb(0_0_0/0.45)] md:rounded-md'
                    : 'rounded-md shadow-[0_32px_64px_-32px_rgb(0_0_0/0.45)] md:rounded-lg',
                ]"
                @pointerenter="enter($event, shot.href)"
                @pointerleave="leave"
              >
                <span
                  class="flex items-center border-b border-black/8 font-mono leading-none text-black/45"
                  :class="windowBar[layout]"
                  dir="ltr"
                >
                  <span class="size-1.5 shrink-0 rounded-full bg-black/15" aria-hidden="true" />
                  <span v-if="shot.host" class="truncate">{{ shot.host }}</span>
                </span>
                <img
                  :src="asset(shot.image)"
                  :alt="`${shot.name} ${ui.work.preview}`"
                  class="block h-auto w-full"
                  loading="lazy"
                />
              </component>
            </div>
          </div>
        </div>

        <template v-else>
          <div class="absolute inset-x-0 -inset-y-[7%]" data-parallax>
            <div class="size-full transition-transform duration-1200 ease-expo group-hover:scale-[1.035]">
              <ProjectCover :variant="project.cover" :active="hovered" />
            </div>
          </div>

          <!-- Over artwork the caption sits in the frame's top corners. -->
          <div
            class="type-label pointer-events-none absolute inset-x-0 top-0 flex justify-between p-4 md:p-5"
            :class="captionTone[project.cover]"
          >
            <span>{{ ui.work.figure }} {{ pad(index) }}</span>
            <span>{{ project.category }}</span>
          </div>
        </template>
      </div>
    </component>

    <header class="mt-6 grid grid-cols-12 gap-x-6 gap-y-6 md:mt-9" data-reveal="fade">
      <div class="col-span-12 flex items-start gap-5 lg:col-span-5">
        <span class="type-label pt-2 text-accent-ink md:pt-3.5">{{ pad(index) }}</span>
        <div class="min-w-0">
          <h3 class="type-display text-[clamp(2rem,3.8vw,3.75rem)] leading-none!">{{ project.title }}</h3>
          <p class="type-label mt-3.5 text-muted">{{ project.kind }}</p>
          <!-- A visible link too: the cover alone gives no cue on touch screens. -->
          <a
            v-if="project.href"
            :href="project.href"
            target="_blank"
            rel="noopener noreferrer"
            class="group type-label mt-5 inline-flex items-center gap-2"
          >
            <span class="link-line">{{ ui.work.view }}</span>
            <span class="text-muted"><IconArrow swap /></span>
          </a>
        </div>
      </div>

      <p
        class="col-span-12 text-pretty text-[clamp(1.25rem,1.75vw,1.625rem)] leading-[1.32] tracking-[-0.015em] lg:col-span-7 lg:col-start-6 rtl:leading-[1.65]"
      >
        {{ project.summary }}
      </p>
    </header>

    <!-- What to take away: one headline fact, the key points, then the stack or live examples. -->
    <div
      class="mt-10 grid grid-cols-12 gap-x-6 gap-y-10 border-t border-line pt-8 md:mt-14 md:pt-10"
      data-reveal="stagger"
    >
      <div v-if="project.fact" class="col-span-12 lg:col-span-5">
        <h4 class="type-label text-muted">{{ project.fact.label }}</h4>
        <p class="type-display mt-4 text-[clamp(2.5rem,4.6vw,4.5rem)] leading-none! tabular-nums">
          <!-- Figures read left to right in every language. -->
          <bdi dir="ltr">{{ project.fact.value }}</bdi>
        </p>
      </div>

      <div v-if="project.points?.length" class="col-span-12 sm:col-span-6 lg:col-span-4">
        <h4 class="type-label text-muted">{{ ui.work.highlights }}</h4>
        <ul class="mt-4 space-y-2.5 text-lg/snug">
          <li v-for="point in project.points" :key="point" class="flex gap-4">
            <span class="mt-[0.62em] h-px w-4 shrink-0 bg-accent" aria-hidden="true" />
            <span class="text-pretty">{{ point }}</span>
          </li>
        </ul>
      </div>

      <div v-if="project.stack?.length" class="col-span-12 sm:col-span-6 lg:col-span-3">
        <h4 class="type-label text-muted">{{ ui.work.stack }}</h4>
        <ul class="type-label mt-5 flex flex-wrap gap-x-3 gap-y-2">
          <li v-for="(tech, t) in project.stack" :key="tech" class="flex gap-3 whitespace-nowrap">
            {{ tech }}
            <span v-if="t < project.stack.length - 1" class="text-faint" aria-hidden="true">/</span>
          </li>
        </ul>
      </div>

      <div v-if="project.examples?.length" class="col-span-12 sm:col-span-6 lg:col-span-3">
        <h4 class="type-label text-muted">{{ ui.work.examples }}</h4>
        <ul class="mt-4 space-y-2.5 text-lg/snug">
          <li v-for="example in project.examples" :key="example.href">
            <a
              :href="example.href"
              target="_blank"
              rel="noopener noreferrer"
              class="group inline-flex items-center gap-2"
              dir="ltr"
            >
              <span class="link-line">{{ hostOf(example.href) }}</span>
              <span class="text-muted"><IconArrow swap /></span>
            </a>
          </li>
        </ul>
      </div>
    </div>
  </article>
</template>
