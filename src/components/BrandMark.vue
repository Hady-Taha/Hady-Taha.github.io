<script setup>
/**
 * The HT mark: a pillar with an arm, a post, and an orange cap.
 * This is the small-size drawing (blocks 4 wide, gaps 2, on a 22-unit grid), so at 22 pixels
 * every edge lands on a whole pixel. Blocks take the text colour; the cap takes the accent.
 * It is not mirrored in right-to-left: the letters are Latin.
 * Inside a parent `.group`, the cap lifts slightly on hover and keyboard focus.
 */
</script>

<template>
  <svg class="block size-[22px] flex-none overflow-visible" viewBox="0 0 22 22" aria-hidden="true">
    <path fill="currentColor" d="M0 0H4V12H10V16H4V22H0Z" />
    <path fill="currentColor" d="M12 6H16V22H12Z" />
    <path
      class="fill-accent transition-transform duration-500 ease-expo group-hover:-translate-y-0.5 group-focus-visible:-translate-y-0.5 motion-reduce:transition-none"
      d="M6 0H22V4H6Z"
    />
  </svg>
</template>
