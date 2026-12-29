import { locale, locales } from '../lib/i18n'

/**
 * `site` and `ui` always read from the active language, so components can use
 * `site.name` or `ui.nav.work` without knowing which language is showing.
 *
 * To edit the words themselves, open content.en.js and content.ar.js.
 */
const current = () => locales[locale.value].content

export const site = new Proxy({}, { get: (_, key) => current()[key] })
export const ui = new Proxy({}, { get: (_, key) => current().ui[key] })
