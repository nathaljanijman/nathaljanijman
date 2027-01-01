// Tekent de stilstaande thumbnails van Insights: public/images/insights/<naam>-<taal>.
// PNG van 1200x630 voor delen op LinkedIn, WebP voor op de site.
// Gebruik: npm run insights:thumbnails
const fs = require('fs');
const path = require('path');
const { chromium } = require('@playwright/test');
const sharp = require('sharp');

const uit = path.join(__dirname, '../public/images/insights');
const talen = {
    nl: { lagen: ['Schermen', 'Logica', 'Gegevens'], idee: 'Idee' },
    en: { lagen: ['Screens', 'Logic', 'Data'], idee: 'Idea' },
};
const namen = ['applicatie-opzetten', 'web-en-app', 'zonder-developers'];
const kleuren = ['#0047AB', '#0B2A5C', '#1E5FBF'];
const L = 'class="lijn" pathLength="1"';
const vlak = (y, kleur, binnen, naam) => `<g transform="matrix(.9 .36 -.9 .36 225 ${y})"><rect width="160" height="160" rx="14" fill="${kleur}"/><rect ${L} width="160" height="160" rx="14"/>${binnen}</g><path ${L} d="M374 ${y + 58}H410"/><text class="na" x="424" y="${y + 66}">${naam}</text>`;
const beelden = [
  // Drie lagen op elkaar: schermen, logica, gegevens
  t => vlak(160, '#00398A', `<g class="na"><rect class="b" x="24" y="24" width="112" height="28" rx="6"/><rect class="b" x="24" y="66" width="112" height="28" rx="6"/><rect class="b" x="24" y="108" width="112" height="28" rx="6"/></g>`, t.lagen[2])
     + vlak(92, '#0047AB', `<path ${L} d="M42 80H74M86 72L118 42M86 88L118 118"/><g class="na"><circle class="w" cx="36" cy="80" r="12"/><circle class="w" cx="80" cy="80" r="12"/><circle class="w" cx="124" cy="36" r="12"/><circle class="w" cx="124" cy="124" r="12"/></g>`, t.lagen[1])
     + vlak(24, '#1E5FBF', `<g class="na"><rect class="w" x="22" y="22" width="116" height="48" rx="8"/><rect class="b" x="22" y="84" width="52" height="54" rx="8"/><rect class="b" x="86" y="84" width="52" height="54" rx="8"/></g>`, t.lagen[0]),
  // Dezelfde inhoud in een browser en op een telefoon
  () => `<rect ${L} x="70" y="56" width="300" height="190" rx="14"/><path ${L} d="M70 92H370"/><g class="na"><circle class="w" cx="92" cy="74" r="5"/><circle class="w" cx="110" cy="74" r="5"/><circle class="w" cx="128" cy="74" r="5"/><rect class="b" x="152" y="66" width="196" height="16" rx="8"/><rect class="w" x="92" y="112" width="256" height="52" rx="8"/><rect class="b" x="92" y="178" width="76" height="46" rx="8"/><rect class="b" x="182" y="178" width="76" height="46" rx="8"/><rect class="b" x="272" y="178" width="76" height="46" rx="8"/></g>
   <rect ${L} x="420" y="36" width="112" height="228" rx="22"/><g class="na"><rect class="w" x="458" y="48" width="36" height="9" rx="4.5"/><rect class="w" x="434" y="72" width="84" height="52" rx="8"/><rect class="b" x="434" y="134" width="84" height="32" rx="8"/><rect class="b" x="434" y="176" width="84" height="32" rx="8"/><rect class="w" x="452" y="246" width="48" height="5" rx="2.5"/><circle class="w" cx="448" cy="228" r="7"/><circle class="b" cx="476" cy="228" r="7"/><circle class="b" cx="504" cy="228" r="7"/></g>`,
  // Van een briefje met een idee naar een werkend scherm
  t => `<g transform="rotate(-6 140 150)"><path class="w" d="M70 80H210V190L180 220H70Z"/><path d="M210 190H180V220Z" fill="#A9C8F5"/><text x="90" y="122" style="fill:#0B2A5C;font-weight:700">${t.idee}</text><path d="M92 146H186M92 168H164" stroke="#0B2A5C" stroke-width="4" stroke-linecap="round" opacity=".45"/></g>
   <path ${L} d="M238 150H312M294 132L314 150L294 168"/>
   <rect ${L} x="346" y="52" width="196" height="196" rx="16"/><g class="na"><rect class="b" x="366" y="72" width="156" height="70" rx="8"/><rect class="b" x="366" y="156" width="104" height="12" rx="6"/><rect class="w" x="366" y="186" width="116" height="40" rx="20"/></g><path class="na" d="M462 204L500 218L484 225L477 241Z" fill="#0B2A5C" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M404 206L414 216L434 196" fill="none" stroke="#1E5FBF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
];

(async () => {
    fs.mkdirSync(uit, { recursive: true });
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    for (const [taal, t] of Object.entries(talen)) {
        for (const [i, naam] of namen.entries()) {
            await page.setContent(`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Raleway:wght@600;700&display=block">
                <style>body{margin:0;background:${kleuren[i]}}svg{display:block}.lijn{fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
                text{font:600 23px Raleway,sans-serif;fill:#fff}.w{fill:#fff}.b{fill:rgba(255,255,255,.28)}</style>
                <svg width="1200" height="630" viewBox="0 -7.5 600 315">${beelden[i](t)}</svg>`, { waitUntil: 'networkidle' });
            await page.evaluate(() => document.fonts.ready);
            const png = await page.screenshot();
            const bestand = path.join(uit, `${naam}-${taal}`);
            await sharp(png).png({ palette: true, quality: 95 }).toFile(`${bestand}.png`);
            await sharp(png).webp({ nearLossless: true }).toFile(`${bestand}.webp`);
            await sharp(png).resize(640).webp({ quality: 85 }).toFile(`${bestand}-640w.webp`);
        }
    }
    await browser.close();
})();
