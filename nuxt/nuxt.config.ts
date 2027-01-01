import { fileURLToPath } from 'node:url'

// PROEF=artifact maakt een versie die onder elk adres werkt, om te laten zien.
const artifact = process.env.PROEF === 'artifact'

export default defineNuxtConfig({
  modules: ['@nuxt/ui', '@nuxtjs/i18n'],
  compatibilityDate: '2026-12-01',
  telemetry: false,
  devtools: { enabled: false },
  css: ['~/assets/main.css'],
  // Altijd donker, dus geen lichte stand. Het lettertype komt uit een pakket, niet van Google
  ui: { colorMode: false, fonts: false },
  // Alle iconen gaan mee in de site; er wordt niets bij een andere server opgehaald
  icon: { provider: 'none', clientBundle: { scan: true } },
  i18n: {
    baseUrl: 'https://nathaljanijman.com',
    strategy: artifact ? 'no_prefix' : 'prefix',
    defaultLocale: 'nl',
    detectBrowserLanguage: false,
    locales: [
      { code: 'nl', language: 'nl-NL', name: 'Nederlands', file: 'nl.json' },
      { code: 'en', language: 'en-GB', name: 'English', file: 'en.json' }
    ]
  },
  ssr: !artifact,
  app: {
    ...(artifact && { cdnURL: './', buildAssetsDir: 'app/' }),
    head: {
      htmlAttrs: { class: 'dark' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#000000' },
        { name: 'robots', content: 'noindex' } // proefstuk
      ]
    }
  },
  runtimeConfig: { public: { beelden: artifact ? 'images/' : '/images/' } },
  nitro: {
    // Foto's blijven op een plek staan: de map van de huidige site
    publicAssets: [{ baseURL: 'images', dir: fileURLToPath(new URL('../public/images', import.meta.url)), maxAge: 31536000 }],
    // /nl.html in plaats van /nl/index.html, zodat Cloudflare Pages /nl zonder omweg toont
    prerender: { autoSubfolderIndex: false, routes: artifact ? ['/'] : ['/nl', '/en'], crawlLinks: false }
  },
  hooks: {
    // Eerst stijl en tekst, dan pas het script: zo staat de pagina eerder in beeld
    'build:manifest'(manifest) {
      for (const f of Object.values(manifest)) if (f.resourceType === 'script') f.preload = false
    },
    'pages:extend'(pages) {
      if (artifact) for (const p of pages) p.path = '/:pad(.*)*'
    }
  }
})
