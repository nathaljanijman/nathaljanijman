# Insights

Elk artikel is een map met `nl.md` en `en.md`. Eén taal mag ook.

```
content/insights/mijn-artikel/nl.md
```

```
---
titel: Titel van het artikel
omschrijving: Een of twee zinnen voor de kaart, Google en LinkedIn.
slug: titel-van-het-artikel
datum: 2027-01-31
bijgewerkt: 2027-02-14
afbeelding: applicatie-opzetten-nl
alt: Wat er op de afbeelding staat
---
De tekst, in Markdown. Tussenkoppen beginnen met ##.
```

- `slug` is het adres: `/nl/insights/titel-van-het-artikel`. Verander het niet na publicatie, anders werken gedeelde links niet meer.
- `bijgewerkt` is niet verplicht.
- `afbeelding` staat in `public/images/insights/` als `<naam>.png` en `<naam>.webp` (1200 bij 630 pixels) en `<naam>-640w.webp`. De drie getekende afbeeldingen maak je met `npm run insights:thumbnails`.
- Een map die met `_` begint is een concept en komt niet op de site.

Draai daarna `npm run insights:build` en zet de gewijzigde bestanden in `public/` mee in de commit. Dat commando maakt ook `sitemap.xml`, `robots.txt`, `llms.txt` en `404.html`. Een nieuwe losse pagina die in Google hoort, zet je in `PAGINAS` in `scripts/build-insights.js`. Bij het eerste artikel komt Insights vanzelf in het menu van de homepage en mag Google de sectie tonen.

Draai het ook na een wijziging in `css/style.css`, `css/insights.css`, `js/insights.js` of een ander bestand dat de Insights-pagina's laden. De CI-check controleert dit.
