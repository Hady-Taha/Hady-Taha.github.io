import { onBeforeUnmount, onMounted } from 'vue'
import { gsap, SplitText, prefersReducedMotion } from '../lib/gsap'
import { appReady } from '../lib/ready'

const once = (trigger, start = 'top 88%') => ({ trigger, start, once: true })

// Once an element has arrived, hand it back to the stylesheet. Leftover inline
// transforms would otherwise fight CSS hover effects on the same element.
const SETTLED = 'transform,translate,rotate,scale,opacity,visibility'

/**
 * Scroll reveals, declared in the template with data attributes:
 *
 *   data-reveal="rule"     hairline that draws in from the left
 *   data-reveal="fade"     fades up (optional data-delay="0.2")
 *   data-reveal="stagger"  direct children fade up one after another
 *   data-reveal="lines"    text rises line by line from behind a mask
 *   data-reveal="clip"     block wipes open from the bottom, contents settle
 *   data-parallax          drifts slower than the page inside its frame
 */
function reveal(scope) {
  const q = gsap.utils.selector(scope)

  q('[data-reveal="rule"]').forEach((el) => {
    gsap.from(el, { scaleX: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: once(el, 'top 95%') })
  })

  q('[data-reveal="fade"]').forEach((el) => {
    gsap.from(el, {
      autoAlpha: 0,
      y: 24,
      duration: 1.1,
      delay: Number(el.dataset.delay) || 0,
      clearProps: SETTLED,
      scrollTrigger: once(el),
    })
  })

  q('[data-reveal="stagger"]').forEach((el) => {
    gsap.from(el.children, {
      autoAlpha: 0,
      y: 28,
      duration: 1.1,
      stagger: 0.09,
      clearProps: SETTLED,
      scrollTrigger: once(el),
    })
  })

  q('[data-reveal="lines"]').forEach((el) => {
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'split-line',
      autoSplit: true,
      onSplit: (split) =>
        gsap.from(split.lines, {
          yPercent: 108,
          duration: 1.3,
          ease: 'expo.out',
          stagger: 0.09,
          scrollTrigger: once(el),
        }),
    })
  })

  q('[data-reveal="clip"]').forEach((el) => {
    gsap
      .timeline({ scrollTrigger: once(el, 'top 86%') })
      .fromTo(
        el,
        { clipPath: 'inset(100% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.out', clearProps: 'clipPath' },
      )
      .from(el.firstElementChild, { scale: 1.3, duration: 1.9, ease: 'expo.out' }, 0)
  })

  q('[data-parallax]').forEach((el) => {
    gsap.fromTo(
      el,
      { yPercent: -6 },
      {
        yPercent: 6,
        ease: 'none',
        scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    )
  })
}

/**
 * Wires the reveals above for everything inside `root`, then runs `extra` for
 * any section-specific animation. Everything is cleaned up on unmount.
 */
export function useReveal(root, extra) {
  let ctx

  onMounted(() => {
    appReady.then(() => {
      if (!root.value) return
      const reduced = prefersReducedMotion()
      ctx = gsap.context(() => {
        if (!reduced) reveal(root.value)
        extra?.({ reduced, q: gsap.utils.selector(root.value) })
      }, root.value)
    })
  })

  onBeforeUnmount(() => ctx?.revert())
}
