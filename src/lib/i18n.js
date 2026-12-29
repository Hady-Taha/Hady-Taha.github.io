import { ref } from 'vue'
import en from '../data/content.en'
import ar from '../data/content.ar'

/**
 * Languages the site speaks. To add one: write a content.xx.js with the same
 * shape, import it and list it here. `label` is what the switch shows.
 */
export const locales = {
  en: { content: en, dir: 'ltr', label: 'EN', name: 'English' },
  ar: { content: ar, dir: 'rtl', label: 'عربي', name: 'العربية' },
}

/** ?lang=ar in the address wins, then the visitor's last choice, then their browser. */
function initialLocale() {
  const fromUrl = new URLSearchParams(window.location.search).get('lang')
  if (fromUrl && fromUrl in locales) return fromUrl
  try {
    const saved = localStorage.getItem('lang')
    if (saved && saved in locales) return saved
  } catch {
    /* storage unavailable */
  }
  const browser = (navigator.language || '').slice(0, 2)
  return browser in locales ? browser : 'en'
}

export const locale = ref(initialLocale())

/** Reflect the language on <html> so direction, fonts and metadata follow. */
function applyLocale(code) {
  const { content, dir } = locales[code]
  const root = document.documentElement
  root.lang = code
  root.dir = dir
  document.title = `${content.name} — ${content.role}`
  document.querySelector('meta[name="description"]')?.setAttribute('content', content.description)
}

export function setLocale(code) {
  if (!(code in locales)) return
  locale.value = code
  applyLocale(code)

  try {
    localStorage.setItem('lang', code)
  } catch {
    /* the choice just lasts for this visit */
  }

  // Keep the address shareable in the chosen language.
  const url = new URL(window.location.href)
  url.searchParams.set('lang', code)
  window.history.replaceState(null, '', url)
}

/** The language the switch would change to. */
export const nextLocale = () => {
  const codes = Object.keys(locales)
  return codes[(codes.indexOf(locale.value) + 1) % codes.length]
}

applyLocale(locale.value)
