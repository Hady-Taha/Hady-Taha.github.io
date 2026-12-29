import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText)
gsap.defaults({ ease: 'power3.out', duration: 0.8 })

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const hasFinePointer = () =>
  window.matchMedia('(hover: hover) and (pointer: fine)').matches

export { gsap, ScrollTrigger, ScrollSmoother, SplitText }
