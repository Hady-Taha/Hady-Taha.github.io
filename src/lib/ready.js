/**
 * One shared "the page is ready to animate" moment.
 *
 * Components queue their GSAP setup on `appReady`. SitePage resolves it once
 * the smooth scroller exists and the fonts have loaded, so text is measured and
 * split with its final metrics and ScrollTriggers are created in page order.
 *
 * Switching language rebuilds the page, so the moment can be reset and reused.
 */
let resolve

export let appReady = new Promise((r) => (resolve = r))

export function markReady() {
  document.documentElement.classList.add('is-ready')
  resolve()
}

export function resetReady() {
  document.documentElement.classList.remove('is-ready')
  appReady = new Promise((r) => (resolve = r))
}

/** Resolves when the fonts needed to draw `sample` are in, or after `timeout`. */
export function fontsLoaded(sample = '', timeout = 2500) {
  if (!document.fonts?.load) return Promise.resolve()

  const text = `${sample} Aa`
  const loads = Promise.all([
    document.fonts.load('600 1em "Mona Sans Variable", "Alexandria Variable"', text),
    document.fonts.load('400 1em "Geist Mono Variable", "Alexandria Variable"', text),
  ]).then(() => document.fonts.ready)

  // Never hold the page hostage to a slow font.
  return Promise.race([loads.catch(() => {}), new Promise((r) => setTimeout(r, timeout))])
}
