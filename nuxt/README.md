# Proefstuk: homepage in Nuxt UI

Los van de huidige site: `public/` en `functions/` zijn niet veranderd en deze map wordt niet gepubliceerd.

- `npm ci`, daarna `npm run dev` om te werken of `npm run generate` om de statische site te maken in `.output/public`.
- `PROEF=artifact npx nuxt generate` maakt een versie die onder elk adres werkt, om te laten zien.
- De stijl van Nuxt UI staat in `app/app.config.ts`, de eigen animaties in `app/assets/main.css`.
- Een project toevoegen: een regel in `app/utils/projecten.ts` en de teksten in `i18n/locales`.
- `scripts/csp.mjs` schrijft `_headers` met een vingerafdruk voor de scripts die Nuxt in de pagina zet.

Nog niet overgezet: Bio, contactkaarten, chatvenster, sticker op de foto, footer, andere pagina's, Insights en metingen.
