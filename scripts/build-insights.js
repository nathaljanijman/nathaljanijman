// Maakt de Insights-pagina's uit content/insights, plus sitemap.xml, robots.txt, llms.txt en 404.html. Zie content/insights/README.md.
//   npm run insights:build   schrijft alles naar public/
//   npm run insights:check   faalt als public/ niet meer klopt met de content
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://nathaljanijman.com';
const TALEN = ['nl', 'en'];
const LINKEDIN = 'https://linkedin.com/in/nathalja-nijman-86410389';
const WIKIPEDIA = 'https://nl.wikipedia.org/wiki/Nathalja_Nijman';

const T = {
    nl: {
        locale: 'nl_NL', datum: 'nl-NL', naam: 'Nederlands',
        skip: 'Ga naar de inhoud', menu: 'Hoofdmenu', onder: 'Menu onderaan', kruimels: 'Kruimelpad', taal: 'Taal kiezen',
        home: 'Home', projects: 'Projecten', insights: 'Insights', about: 'Bio', contact: 'Contact',
        omschrijving: 'Artikelen van product owner Nathalja Nijman over het maken van digitale producten, van opzet tot werkende app.',
        leeg: 'Hier ga ik schrijven over het maken van digitale producten. De eerste artikelen moeten nog komen. Dit zijn de onderwerpen.',
        vol: 'Over het maken van digitale producten, van opzet tot werkende app.',
        lees: 'Lees artikel', door: 'Door', minuten: 'min lezen', bijgewerkt: 'Bijgewerkt op',
        deel: 'Deel dit artikel', kopie: 'Kopieer link', klaar: 'Link gekopieerd',
        stap: 'Werk je aan iets vergelijkbaars?', stapTekst: 'Vertel me over je idee, project of vraag.', stapKnop: 'Neem contact op',
        verder: 'Lees verder', weg: 'Deze pagina bestaat niet', wegTekst: 'Misschien is de link veranderd.', alle: 'Bekijk alle insights',
    },
    en: {
        locale: 'en_GB', datum: 'en-GB', naam: 'English',
        skip: 'Skip to content', menu: 'Main menu', onder: 'Bottom menu', kruimels: 'Breadcrumb', taal: 'Choose language',
        home: 'Home', projects: 'Work', insights: 'Insights', about: 'Bio', contact: 'Contact',
        omschrijving: 'Articles by product owner Nathalja Nijman about making digital products, from setup to working app.',
        leeg: 'This is where I will write about making digital products. The first articles are still to come. These are the topics.',
        vol: 'About making digital products, from setup to working app.',
        lees: 'Read article', door: 'By', minuten: 'min read', bijgewerkt: 'Updated on',
        deel: 'Share this article', kopie: 'Copy link', klaar: 'Link copied',
        stap: 'Working on something similar?', stapTekst: 'Tell me about your idea, project or question.', stapKnop: 'Get in touch',
        verder: 'Read next', weg: 'This page does not exist', wegTekst: 'The link may have changed.', alle: 'View all insights',
    },
};

// Wat bezoekers zien zolang er nog geen artikelen zijn
const ONDERWERPEN = {
    nl: [
        ['applicatie-opzetten', 'Een applicatie opzetten', 'Hoe je begint en welke onderdelen je nodig hebt.'],
        ['web-en-app', 'Web development en app development', 'Wat het verschil is tussen een webapp en een app voor je telefoon.'],
        ['zonder-developers', 'Waarde creëren zonder developers', 'Wat je als product owner nu zelf kunt maken.'],
    ],
    en: [
        ['applicatie-opzetten', 'Setting up an application', 'How you start and which parts you need.'],
        ['web-en-app', 'Web development and app development', 'How a web app differs from an app on your phone.'],
        ['zonder-developers', 'Creating value without developers', 'What you can now build yourself as a product owner.'],
    ],
};

const ICONEN = {
    home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    projects: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
    insights: '<path d="M5 3h14v18H5z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    about: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    contact: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
};
const icoon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${ICONEN[k]}</svg>`;

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// "<" gecodeerd, zodat tekst nooit uit het script-element kan breken
const jsonLd = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const overzicht = taal => `/${taal}/insights`;
// /nl en /en sturen door naar de homepage; js/insights.js onthoudt de taal
const thuis = (taal, anker = '') => `/${taal}${anker}`;
const publicPad = p => path.join(ROOT, 'public', p);
const versie = p => `/${p}?v=${crypto.createHash('sha256').update(fs.readFileSync(publicPad(p))).digest('hex').slice(0, 8)}`;

// ---------- Content lezen ----------

function leesArtikel(bestand, taal, id, marked) {
    const fout = tekst => { throw new Error(`${id}/${taal}.md: ${tekst}`); };
    const m = fs.readFileSync(bestand, 'utf8').replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!m) fout('begint niet met een blok tussen --- en ---');
    const kop = {};
    for (const regel of m[1].split('\n')) {
        const r = regel.match(/^(\w+):\s*(.*)$/);
        if (r) kop[r[1]] = r[2].trim();
    }
    for (const veld of ['titel', 'omschrijving', 'slug', 'datum', 'afbeelding', 'alt']) {
        if (!kop[veld]) fout(`"${veld}" ontbreekt`);
    }
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(kop.slug)) fout('"slug" mag alleen kleine letters, cijfers en streepjes hebben');
    for (const veld of ['datum', 'bijgewerkt']) {
        if (kop[veld] && !(/^\d{4}-\d\d-\d\d$/.test(kop[veld]) && !isNaN(Date.parse(kop[veld])))) fout(`"${veld}" moet jjjj-mm-dd zijn`);
    }
    for (const eind of ['.png', '.webp', '-640w.webp']) {
        const beeld = `images/insights/${kop.afbeelding}${eind}`;
        if (!/^[a-z0-9-]+$/.test(kop.afbeelding) || !fs.existsSync(publicPad(beeld))) fout(`afbeelding public/${beeld} bestaat niet`);
    }
    if (/^# /m.test(m[2].replace(/^```[\s\S]*?^```/gm, ''))) fout('gebruik ## voor tussenkoppen; de titel staat al als # op de pagina');
    const html = marked.parse(m[2]);
    const woorden = html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
    return { ...kop, id, taal, html, woorden, minuten: Math.max(1, Math.round(woorden / 220)), pad: `${overzicht(taal)}/${kop.slug}` };
}

function leesContent(map) {
    const artikelen = { nl: [], en: [] };
    if (!fs.existsSync(map)) return artikelen;
    for (const d of fs.readdirSync(map, { withFileTypes: true })) {
        if (!d.isDirectory() || d.name.startsWith('_')) continue; // _ ervoor = concept
        const { marked } = require('marked');
        for (const taal of TALEN) {
            const bestand = path.join(map, d.name, `${taal}.md`);
            if (!fs.existsSync(bestand)) continue;
            const a = leesArtikel(bestand, taal, d.name, marked);
            if (artikelen[taal].some(b => b.slug === a.slug)) throw new Error(`${d.name}/${taal}.md: slug "${a.slug}" bestaat al`);
            artikelen[taal].push(a);
        }
    }
    for (const taal of TALEN) artikelen[taal].sort((a, b) => b.datum.localeCompare(a.datum) || a.id.localeCompare(b.id));
    return artikelen;
}

// ---------- Onderdelen ----------

function pagina({ taal, titel, omschrijving, pad, talen, inhoud, data = [], beeld, type = 'website', index = true, extraHead = '', metInsights = true }) {
    const t = T[taal];
    const url = SITE + pad;
    const og = beeld || { src: `/images/insights/applicatie-opzetten-${taal}.png`, alt: '' };
    const menu = [['home', ''], ['projects', '#projects'], ...(metInsights ? [['insights']] : []), ['about', '#about']];
    const link = (k, anker) => (k === 'insights' ? overzicht(taal) : thuis(taal, anker));
    const huidig = k => (k === 'insights' && pad.startsWith(overzicht(taal)) ? ` aria-current="${pad === overzicht(taal) ? 'page' : 'true'}"` : '');
    const taalLink = (l, klasse, tekst) => `<a class="${klasse}" href="${talen[l] || overzicht(l)}" hreflang="${l}" lang="${l}"${l === taal ? ' aria-current="true"' : ''}>${tekst}</a>`;
    const hreflang = index
        ? [...TALEN.filter(l => talen[l]).map(l => `<link rel="alternate" hreflang="${l}" href="${SITE}${talen[l]}">`),
            `<link rel="alternate" hreflang="x-default" href="${SITE}${talen.nl || talen.en}">`].join('\n    ')
        : '';
    return `<!DOCTYPE html>
<!-- Gemaakt door scripts/build-insights.js. Niet hier aanpassen. -->
<html lang="${taal}" data-theme="dark">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${esc(titel)}</title>
    <meta name="description" content="${esc(omschrijving)}">
    <meta name="author" content="Nathalja Nijman">
    <meta name="robots" content="${index ? 'index, follow, max-image-preview:large' : 'noindex, follow'}">
    ${index ? `<link rel="canonical" href="${url}">\n    ${hreflang}` : ''}
    <meta property="og:type" content="${type}">
    <meta property="og:site_name" content="Nathalja Nijman">
    <meta property="og:locale" content="${t.locale}">
    <meta property="og:title" content="${esc(beeld ? beeld.titel : titel)}">
    <meta property="og:description" content="${esc(omschrijving)}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${SITE}${og.src}">
    <meta property="og:image:type" content="image/png">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${esc(og.alt)}">
    <meta name="twitter:card" content="summary_large_image">${extraHead}
    <meta name="theme-color" content="#000000">
    <link rel="icon" href="/favicon.ico">
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
    <link rel="manifest" href="/site.webmanifest">
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-JMLD724KEM"></script>
    <script src="${versie('js/ga-init.js')}"></script>
    <script src="${versie('js/posthog-init.js')}"></script>
    <link rel="stylesheet" href="${versie('css/style.css')}">
    <link rel="stylesheet" href="${versie('components/mobile-bottom-nav.css')}">
    <link rel="stylesheet" href="${versie('css/insights.css')}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="preload" href="https://fonts.googleapis.com/css2?family=Raleway:ital,wght@0,100..900;1,100..900&amp;display=swap" as="style" data-async-css>
    <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Raleway:ital,wght@0,100..900;1,100..900&amp;display=swap"></noscript>
    <script src="${versie('js/async-css.js')}"></script>
    ${data.map(jsonLd).join('\n    ')}
</head>
<body>
    <a href="#inhoud" class="skip-navigation">${t.skip}</a>
    <header class="header">
        <div class="header-container">
            <nav class="nav-menu" aria-label="${t.menu}">
                ${menu.map(([k, anker]) => `<a href="${link(k, anker)}" class="nav-link"${huidig(k)}>${t[k]}</a>`).join('\n                ')}
            </nav>
            <div class="header-actions">
                <div class="language-toggle-wrapper">
                    <button type="button" class="language-toggle" id="languageToggle" aria-expanded="false" aria-controls="languageDropdown" aria-label="${t.taal}"><span class="lang-current">${taal.toUpperCase()}</span><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="6,9 12,15 18,9"/></svg></button>
                    <div class="language-dropdown" id="languageDropdown">
                        ${TALEN.map(l => taalLink(l, 'lang-option', T[l].naam)).join('\n                        ')}
                    </div>
                </div>
                <a href="${thuis(taal, '#contact')}" class="contact-button"><span>${t.contact}</span></a>
            </div>
        </div>
    </header>
    <main id="inhoud" class="insights">
${inhoud}
    </main>
    <footer class="simple-footer">
        <div class="container">
            <div class="footer-links">
                <a href="${LINKEDIN}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
                <a href="${WIKIPEDIA}" target="_blank" rel="noopener noreferrer">Wikipedia</a>
            </div>
            <div class="footer-language">${taalLink('nl', 'footer-lang-btn', 'NL')}<span class="footer-lang-separator">|</span>${taalLink('en', 'footer-lang-btn', 'EN')}</div>
            <p class="footer-rights">&copy; Nathalja Nijman</p>
        </div>
    </footer>
    <nav class="mobile-bottom-nav" aria-label="${t.onder}">
        <div class="mobile-bottom-nav-container">
            ${[...menu, ['contact', '#contact']].map(([k, anker]) => `<a href="${link(k, anker)}" class="mobile-nav-item${huidig(k) ? ' active' : ''}"${huidig(k)}><span class="mobile-nav-icon">${icoon(k)}</span><span class="mobile-nav-label">${t[k]}</span></a>`).join('\n            ')}
        </div>
    </nav>
    <script src="${versie('js/insights.js')}"></script>
</body>
</html>
`;
}

// Zichtbaar kruimelpad en dezelfde gegevens voor zoekmachines
function kruimels(taal, laatste) {
    const t = T[taal];
    const pad = [[t.home, thuis(taal), '/'], [t.insights, overzicht(taal), overzicht(taal)], ...(laatste ? [[laatste.titel, laatste.pad, laatste.pad]] : [])];
    return {
        html: `<nav class="kruimels" aria-label="${t.kruimels}"><ol>${pad.map(([naam, href], i) => `<li>${i < pad.length - 1 ? `<a href="${href}">${esc(naam)}</a>` : `<span aria-current="page">${esc(naam)}</span>`}</li>`).join('')}</ol></nav>`,
        data: {
            '@context': 'https://schema.org', '@type': 'BreadcrumbList',
            itemListElement: pad.map(([naam, , url], i) => ({ '@type': 'ListItem', position: i + 1, name: naam, item: SITE + url })),
        },
    };
}

const auteur = { '@type': 'Person', '@id': `${SITE}/#nathalja`, name: 'Nathalja Nijman', url: `${SITE}/`, jobTitle: 'Product Owner', sameAs: [LINKEDIN, WIKIPEDIA] };
const dag = (d, taal) => new Intl.DateTimeFormat(T[taal].datum, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(d));
const tijd = (d, taal) => `<time datetime="${d}">${dag(d, taal)}</time>`;
const plaatje = (naam, alt, sizes, eerst) => `<img src="/images/insights/${naam}.webp" srcset="/images/insights/${naam}-640w.webp 640w, /images/insights/${naam}.webp 1200w" sizes="${sizes}" width="1200" height="630" alt="${esc(alt)}"${eerst ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}`;

function kaart(a, kop, eerst) {
    const t = T[a.taal];
    return `            <li><article class="insight">${plaatje(a.afbeelding, '', '(max-width: 968px) 100vw, 640px', eerst)}>
                <div class="insight-tekst"><p class="insight-meta">${tijd(a.datum, a.taal)} · ${a.minuten} ${t.minuten}</p><${kop}>${esc(a.titel)}</${kop}><p>${esc(a.omschrijving)}</p><a class="insight-knop" href="${a.pad}">${t.lees}<span class="sr-only">: ${esc(a.titel)}</span></a></div></article></li>`;
}

function overzichtPagina(taal, artikelen) {
    const t = T[taal];
    const lijst = artikelen[taal];
    const k = kruimels(taal);
    const kaarten = lijst.length
        ? lijst.map((a, i) => kaart(a, 'h2', i === 0))
        : ONDERWERPEN[taal].map(([beeld, titel, tekst], i) => `            <li><div class="insight">${plaatje(`${beeld}-${taal}`, '', '(max-width: 968px) 100vw, 400px', i === 0)}>
                <div class="insight-tekst"><h2>${titel}</h2><p>${tekst}</p></div></div></li>`);
    return pagina({
        taal,
        titel: `${t.insights} | Nathalja Nijman`,
        omschrijving: t.omschrijving,
        pad: overzicht(taal),
        // Een taal zonder artikelen staat op noindex en hoort dus niet in hreflang
        talen: Object.fromEntries(TALEN.filter(l => artikelen[l].length || !lijst.length).map(l => [l, overzicht(l)])),
        index: lijst.length > 0, // leeg: nog niet in Google
        data: [k.data, ...(lijst.length ? [{
            '@context': 'https://schema.org', '@type': 'CollectionPage', '@id': `${SITE}${overzicht(taal)}`, url: `${SITE}${overzicht(taal)}`,
            name: t.insights, description: t.omschrijving, inLanguage: taal, author: auteur,
            mainEntity: { '@type': 'ItemList', itemListElement: lijst.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + a.pad, name: a.titel })) },
        }] : [])],
        inhoud: `        ${k.html}
        <div class="insights-kop"><h1>${t.insights}</h1><p>${lijst.length ? t.vol : t.leeg}</p></div>
        <ul class="insights-raster${lijst.length ? ' met-artikelen' : ''}">
${kaarten.join('\n')}
        </ul>`,
    });
}

function artikelPagina(a, artikelen) {
    const t = T[a.taal];
    const k = kruimels(a.taal, a);
    const url = SITE + a.pad;
    const beeld = `/images/insights/${a.afbeelding}.png`;
    const talen = Object.fromEntries(TALEN.flatMap(l => artikelen[l].filter(b => b.id === a.id).map(b => [l, b.pad])));
    const verder = artikelen[a.taal].filter(b => b !== a).slice(0, 2);
    const gewijzigd = a.bijgewerkt || a.datum;
    return pagina({
        taal: a.taal,
        titel: `${a.titel} | Nathalja Nijman`,
        omschrijving: a.omschrijving,
        pad: a.pad,
        talen,
        type: 'article',
        beeld: { src: beeld, alt: a.alt, titel: a.titel },
        extraHead: `
    <meta property="article:published_time" content="${a.datum}">
    <meta property="article:modified_time" content="${gewijzigd}">`,
        data: [k.data, {
            '@context': 'https://schema.org', '@type': 'BlogPosting', '@id': `${url}#artikel`, mainEntityOfPage: url,
            headline: a.titel, description: a.omschrijving, image: [SITE + beeld], datePublished: a.datum, dateModified: gewijzigd,
            inLanguage: a.taal, wordCount: a.woorden, author: auteur, publisher: auteur,
        }],
        inhoud: `        <div class="insight-artikel">
        ${k.html}
        <article>
            <h1>${esc(a.titel)}</h1>
            <p class="insight-inleiding">${esc(a.omschrijving)}</p>
            <p class="insight-meta">${t.door} <a href="${thuis(a.taal, '#about')}" rel="author">Nathalja Nijman</a> · ${tijd(a.datum, a.taal)} · ${a.minuten} ${t.minuten}${a.bijgewerkt && a.bijgewerkt !== a.datum ? ` · ${t.bijgewerkt} ${tijd(a.bijgewerkt, a.taal)}` : ''}</p>
            ${plaatje(a.afbeelding, a.alt, '(max-width: 868px) 100vw, 820px', true)} class="insight-beeld">
            <div class="insight-lopend">
${a.html}            </div>
        </article>
        <div class="insight-delen"><span>${t.deel}</span><a class="insight-knop rand" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}" target="_blank" rel="noopener noreferrer">LinkedIn</a><button type="button" class="insight-knop rand" id="kopieerLink" data-url="${url}" data-klaar="${t.klaar}" aria-live="polite" hidden>${t.kopie}</button></div>
        <section class="insight-stap"><div><h2>${t.stap}</h2><p>${t.stapTekst}</p></div><a class="insight-knop licht" href="${thuis(a.taal, '#contact')}">${t.stapKnop}</a></section>${verder.length ? `
        <h2 class="insights-verder">${t.verder}</h2>
        <ul class="insights-raster twee">
${verder.map(b => kaart(b, 'h3', false)).join('\n')}
        </ul>` : ''}
        </div>`,
    });
}

function nietGevonden(taal) {
    const t = T[taal];
    return pagina({
        taal, titel: `${t.weg} | Nathalja Nijman`, omschrijving: t.wegTekst, pad: `${overzicht(taal)}/404`, talen: {}, index: false,
        inhoud: `        ${kruimels(taal).html}
        <div class="insights-kop"><h1>${t.weg}</h1><p>${t.wegTekst}</p></div>
        <a class="insight-knop" href="${overzicht(taal)}">${t.alle}</a>`,
    });
}

// ---------- Vindbaarheid ----------

// Voor elk onbekend adres buiten Insights. De taal is dan niet bekend, dus in beide talen.
function algemene404(gevuld) {
    const t = T.nl, e = T.en;
    return pagina({
        taal: 'nl', titel: `${t.weg} | Nathalja Nijman`, omschrijving: t.wegTekst, pad: '/404', index: false, metInsights: gevuld,
        talen: Object.fromEntries(TALEN.map(l => [l, thuis(l)])),
        inhoud: `        <div class="insights-kop"><h1>${t.weg}</h1><p>${t.wegTekst}</p><p lang="en">${e.weg}. ${e.wegTekst}</p></div>
        <a class="insight-knop" href="/">Homepage</a>`,
    });
}

// Losse pagina's die in Google horen. Hulppagina's en pagina's met noindex staan hier bewust niet in.
const PAGINAS = ['/', '/portfolio-website'];

function sitemap(artikelen) {
    const regel = (pad, talen = {}, datum) => `  <url>
    <loc>${SITE}${pad}</loc>${datum ? `\n    <lastmod>${datum}</lastmod>` : ''}${Object.entries(talen).map(([l, p]) => `\n    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${p}"/>`).join('')}
  </url>`;
    const recent = a => a.bijgewerkt || a.datum;
    const gevuld = TALEN.filter(l => artikelen[l].length);
    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[
        ...PAGINAS.map(p => regel(p)),
        ...gevuld.map(l => regel(overzicht(l), Object.fromEntries(gevuld.map(m => [m, overzicht(m)])), artikelen[l].map(recent).sort().pop())),
        ...gevuld.flatMap(l => artikelen[l].map(a => regel(a.pad, Object.fromEntries(gevuld.flatMap(m => artikelen[m].filter(b => b.id === a.id).map(b => [m, b.pad]))), recent(a)))),
    ].join('\n')}
</urlset>
`;
}

function llms(artikelen) {
    const deel = l => (artikelen[l].length ? `
## Insights (${T[l].naam})

${artikelen[l].map(a => `- [${a.titel}](${SITE}${a.pad}): ${a.omschrijving}`).join('\n')}
` : '');
    return `# Nathalja Nijman

> Portfolio of Nathalja Nijman, a product owner from the Netherlands. The site is in Dutch and English.

- [Portfolio](${SITE}/): projects, bio and contact
- [LinkedIn](${LINKEDIN})
- [Wikipedia](${WIKIPEDIA})
${TALEN.map(deel).join('')}`;
}

// Menulink op de homepage: pas zichtbaar bij het eerste artikel
function homepage(html, gevuld) {
    const vul = (naam, inhoud) => {
        const re = new RegExp(`(<!-- insights:${naam} -->)[\\s\\S]*?(<!-- /insights:${naam} -->)`);
        if (!re.test(html)) throw new Error(`public/index.html: markering insights:${naam} ontbreekt`);
        html = html.replace(re, (_, a, b) => a + (gevuld ? inhoud : '') + b);
    };
    vul('menu', '<a href="/nl/insights" class="nav-link" data-insights-link>Insights</a>');
    vul('mobiel', `<a href="/nl/insights" class="mobile-nav-item" data-insights-link><div class="mobile-nav-icon">${icoon('insights')}</div><span class="mobile-nav-label">Insights</span></a>`);
    vul('script', `<script src="${versie('js/insights-menu.js')}"></script>`);
    return html;
}

// ---------- Alles samen ----------

function bouw(contentMap = path.join(ROOT, 'content/insights')) {
    const artikelen = leesContent(contentMap);
    const uit = new Map();
    for (const taal of TALEN) {
        uit.set(`${taal}/insights.html`, overzichtPagina(taal, artikelen));
        uit.set(`${taal}/insights/404.html`, nietGevonden(taal));
        for (const a of artikelen[taal]) uit.set(`${taal}/insights/${a.slug}.html`, artikelPagina(a, artikelen));
    }
    uit.set('404.html', algemene404(artikelen.nl.length + artikelen.en.length > 0));
    uit.set('sitemap.xml', sitemap(artikelen));
    uit.set('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
    uit.set('llms.txt', llms(artikelen));
    uit.set('index.html', homepage(fs.readFileSync(publicPad('index.html'), 'utf8'), artikelen.nl.length + artikelen.en.length > 0));
    return uit;
}

// Pagina's van artikelen die niet meer bestaan
function verouderd(uit) {
    return TALEN.flatMap(taal => {
        const map = publicPad(`${taal}/insights`);
        return fs.existsSync(map) ? fs.readdirSync(map).map(f => `${taal}/insights/${f}`).filter(f => !uit.has(f)) : [];
    });
}

if (require.main === module) {
    const uit = bouw();
    if (process.argv.includes('--check')) {
        const anders = [...uit].filter(([p, s]) => !fs.existsSync(publicPad(p)) || fs.readFileSync(publicPad(p), 'utf8') !== s).map(([p]) => p).concat(verouderd(uit));
        if (anders.length) {
            console.error(`Niet bijgewerkt: ${anders.join(', ')}. Draai npm run insights:build.`);
            process.exit(1);
        }
        console.log('Insights is bijgewerkt.');
    } else {
        verouderd(uit).forEach(p => fs.rmSync(publicPad(p)));
        for (const [p, s] of uit) {
            fs.mkdirSync(path.dirname(publicPad(p)), { recursive: true });
            fs.writeFileSync(publicPad(p), s);
        }
        console.log(`${uit.size} bestanden geschreven.`);
    }
}

module.exports = { bouw };
