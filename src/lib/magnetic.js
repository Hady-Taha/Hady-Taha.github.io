import { gsap, hasFinePointer, prefersReducedMotion } from './gsap'

/**
 * v-magnetic: the element leans toward the pointer and springs back on leave.
 * Usage: <a v-magnetic="0.3">. The value is the pull strength (0 to 1).
 */
export const vMagnetic = {
  mounted(el, binding) {
    if (!hasFinePointer() || prefersReducedMotion()) return

    const strength = binding.value ?? 0.3
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' })

    const move = (e) => {
      const r = el.getBoundingClientRect()
      // Measure from the resting centre, not the already displaced one.
      const cx = r.left + r.width / 2 - gsap.getProperty(el, 'x')
      const cy = r.top + r.height / 2 - gsap.getProperty(el, 'y')
      xTo((e.clientX - cx) * strength)
      yTo((e.clientY - cy) * strength)
    }

    const leave = () => {
      gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.45)', overwrite: true })
    }

    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    el._magnetic = { move, leave }
  },

  unmounted(el) {
    if (!el._magnetic) return
    el.removeEventListener('pointermove', el._magnetic.move)
    el.removeEventListener('pointerleave', el._magnetic.leave)
    gsap.killTweensOf(el)
  },
}
