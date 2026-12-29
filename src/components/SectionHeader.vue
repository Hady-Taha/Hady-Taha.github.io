<script setup>
/** The rule and caption that open every section: "01  About ......... aside". */
defineProps({
  index: { type: String, required: true },
  title: { type: String, required: true },
})
</script>

<template>
  <header>
    <div class="h-px origin-left bg-line rtl:origin-right" data-reveal="rule" />
    <div class="type-label flex items-baseline justify-between gap-6 pt-4" data-reveal="fade">
      <h2 class="flex items-baseline gap-4">
        <span class="text-accent-ink">{{ index }}</span>
        <span>{{ title }}</span>
      </h2>
      <p v-if="$slots.default" class="text-end text-muted"><slot /></p>
    </div>
  </header>
</template>
