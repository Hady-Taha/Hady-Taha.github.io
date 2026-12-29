import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import site from './src/data/content.en.js'

// Writes the title and description from the English content into index.html, so
// search engines and link previews see real content without running JavaScript.
const siteMeta = () => ({
  name: 'site-meta',
  transformIndexHtml: (html) =>
    html
      .replaceAll('__SITE_TITLE__', `${site.name} — ${site.role}`)
      .replaceAll('__SITE_DESCRIPTION__', site.description),
})

export default defineConfig({
  // Relative addresses, so the built site works at a domain's root and in a
  // sub-folder alike (GitHub Pages serves a project at /repository-name/).
  base: './',
  plugins: [vue(), tailwindcss(), siteMeta()],
  server: { port: 5173 },
})
