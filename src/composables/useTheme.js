import { nextTick, ref } from 'vue'
import { prefersReducedMotion } from '../lib/gsap'

const isDark = ref(document.documentElement.classList.contains('dark'))

function apply(dark) {
  document.documentElement.classList.toggle('dark', dark)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0E0E0D' : '#F3F2EE')
  isDark.value = dark
  try {
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  } catch {
    /* private mode: the choice just lasts for this visit */
  }
}

export function useTheme() {
  /** Switch scheme. Where supported, the new one opens as a circle from the click. */
  function toggle(event) {
    const next = !isDark.value

    if (!document.startViewTransition || prefersReducedMotion()) {
      apply(next)
      return
    }

    const x = event?.clientX ?? window.innerWidth - 40
    const y = event?.clientY ?? 40
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))

    const transition = document.startViewTransition(async () => {
      apply(next)
      await nextTick()
    })

    transition.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 750, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', pseudoElement: '::view-transition-new(root)' },
        )
      })
      .catch(() => {})
  }

  return { isDark, toggle }
}
