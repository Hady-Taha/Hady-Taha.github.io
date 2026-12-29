import { ScrollSmoother, prefersReducedMotion } from './gsap'

let smoother = null

/** Smooth, inertial scrolling. Skipped when the visitor prefers reduced motion. */
export function initSmoothScroll() {
  if (prefersReducedMotion()) return null
  smoother = ScrollSmoother.create({
    wrapper: '#smooth-wrapper',
    content: '#smooth-content',
    smooth: 1.1,
    effects: false,
  })
  return smoother
}

export function destroySmoothScroll() {
  smoother?.kill()
  smoother = null
}

/** Scroll to a selector, an element, or a pixel offset. */
export function scrollToTarget(target) {
  const instant = prefersReducedMotion()

  if (typeof target === 'number') {
    if (smoother && smoother.smooth() > 0) smoother.scrollTo(target, true)
    else window.scrollTo({ top: target, behavior: instant ? 'auto' : 'smooth' })
    return
  }

  const el = typeof target === 'string' ? document.querySelector(target) : target
  if (!el) return

  if (smoother && smoother.smooth() > 0) {
    smoother.scrollTo(el, true, 'top top')
  } else {
    // Touch devices and reduced motion use native scrolling.
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top, behavior: instant ? 'auto' : 'smooth' })
  }
}

/** Freeze page scrolling, e.g. while the mobile menu is open. */
export function lockScroll(locked) {
  smoother?.paused(locked)
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}
