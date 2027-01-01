<script setup lang="ts">
// @ts-nocheck De rekenkern is letterlijk die van public/js/loopbaan.js; typen volgt bij de ombouw.
const { t } = useI18n()
const baanRef = ref(null)
let stop

onMounted(() => {
const baan = baanRef.value
const svg = baan.querySelector('svg')
const punten = [...baan.querySelectorAll('li')]
const stil = rustig()
const smal = matchMedia('(max-width: 1199px)')
const VAN = 2007, WERK = 2017, TOT = 2027.6;

// Jaar naar plek op de lijn (0 tot 1). Niet lineair, zodat elke tekst past;
// de jaartallen staan in de tekst.
const BREED = [[2007, 0], [2017, 0.23], [2020.5, 0.41], [2022.8, 0.615], [2024, 0.68], [2025, 0.8], [TOT, 1]];
let punt = BREED;
const TAKKEN = [
    { soort: 'eigen', van: 2019, tot: 2022, kant: 1 },
    { soort: 'werk', van: 2020.5, tot: 2022.8, kant: -1 },
    { soort: 'eigen', van: 2024, kant: 1 }
];

const reken = (j, p, a, b) => {
    const i = Math.max(1, p.findIndex(q => q[a] >= j));
    const [l, r] = [p[i - 1], p[i]];
    return l[b] + (j - l[a]) / (r[a] - l[a]) * (r[b] - l[b]);
};
const deel = j => reken(Math.min(j, TOT), punt, 0, 1);
const jaar = d => reken(Math.min(d, 1), punt, 1, 0);

// Hoe ver een tak van de hoofdlijn af ligt: 0 is erop, 1 is ernaast
const glad = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const uit = (tak, j) => glad((j - tak.van) / 0.7) - (tak.tot ? glad((j - tak.tot + 0.7) / 0.7) : 0);

let plek, koppen, stand = 0, doel = 0, bezig = false;

function bouw() {
    const b = baan.clientWidth, h = baan.clientHeight;
    if (smal.matches) {
        // De teksten staan gewoon onder elkaar; elk jaartal ligt ter hoogte van zijn naam
        const links = parseFloat(getComputedStyle(baan.querySelector('ol')).paddingLeft) - 54;
        const ys = punten.map(li => [Number(li.dataset.jaar), (li.offsetTop + 12) / h]);
        const [web, advies, apps] = ys.slice(-3);
        punt = [[VAN, 0], ...ys.slice(1, -2), [2022.8, web[1] + (advies[1] - web[1]) * 0.7], advies, apps, [TOT, 1]];
        plek = (j, t) => [links + (t > 0 ? 28 : 12) * t, 4 + deel(j) * (h - 10)];
    } else {
        punt = BREED;
        const rand = parseFloat(getComputedStyle(baan.previousElementSibling).paddingLeft);
        plek = (j, t) => [rand + deel(j) * (b - rand), 209 - (t > 0 ? 92 : 56) * t];
    }
    const lijn = (soort, a, e, f) => {
        let d = '';
        for (let j = a; j <= e + 0.001; j += 0.05) d += (d ? 'L' : 'M') + plek(j, f(j)).map(n => n.toFixed(1)).join(' ');
        return `<path class="s-${soort}" d="${d}"/>`;
    };
    svg.innerHTML = '<defs><clipPath id="lbKnip"><rect x="-40" y="-40"/></clipPath></defs><g clip-path="url(#lbKnip)">'
        + TAKKEN.map(t => lijn(t.soort, t.van, t.tot || TOT, j => t.kant * uit(t, j))).join('')
        + lijn('sport', VAN, WERK, () => 0) + lijn('werk', WERK, TOT, () => 0) + '</g>'
        + TAKKEN.map(t => `<circle class="k-${t.soort}" r="6"/>`).join('') + '<circle class="k-werk" r="6"/>';
    koppen = [...svg.querySelectorAll('circle')];
    punten.forEach(li => {
        const j = Number(li.dataset.jaar);
        // Op desktop staat de huidige rol rechts van de tak met de vorige rol
        const k = li.matches('.web') ? 2022.8 : li.matches('.eigen') ? j + 0.7 : j;
        li.style.setProperty('--x', plek(k, 0)[0] + 'px');
    });
    teken();
}

function teken() {
    const nu = jaar(stand), [x, y] = plek(nu, 0), klaar = stand >= 1 && !smal.matches;
    const rect = svg.querySelector('rect');
    rect.setAttribute('width', smal.matches ? 4000 : x + 40 + (klaar ? 20 : 0));
    rect.setAttribute('height', smal.matches ? y + 40 : 4000);
    koppen.forEach((kop, i) => {
        const tak = TAKKEN[i], t = tak ? uit(tak, nu) : 0;
        const [cx, cy] = plek(nu, tak ? tak.kant * t : 0);
        kop.setAttribute('cx', cx);
        kop.setAttribute('cy', cy);
        kop.style.opacity = klaar || tak && t < 0.02 ? 0 : 1;
        if (!tak) kop.classList.toggle('sport', nu < WERK);
    });
    punten.forEach(li => li.classList.toggle('straks', nu < Number(li.dataset.jaar) - 0.05));
}

function frame() {
    const r = baan.getBoundingClientRect(), h = innerHeight;
    const nieuw = smal.matches ? (h * 0.7 - r.top) / r.height : (h * 0.85 - r.top) / (h * 0.62);
    doel = Math.max(doel, Math.min(1, Math.max(0, nieuw)));
    stand += (doel - stand) * 0.14;
    if (doel - stand < 0.0005) stand = doel;
    teken();
    if (stand !== doel) requestAnimationFrame(frame); else bezig = false;
}
const wek = () => { if (!bezig) { bezig = true; requestAnimationFrame(frame); } };

if (stil) stand = 1
const ro = new ResizeObserver(bouw)
ro.observe(baan)
bouw()
if (!stil) { addEventListener('scroll', wek, { passive: true }); wek() }
stop = () => { ro.disconnect(); removeEventListener('scroll', wek) }
})
onBeforeUnmount(() => stop?.())
</script>

<template>
  <section class="loopbaan" aria-labelledby="loopbaanTitel">
    <h2 id="loopbaanTitel">{{ t('loopbaanTitel') }}</h2>
    <div ref="baanRef" class="lb-baan">
      <svg aria-hidden="true" />
      <ol>
          <li class="sport" data-jaar="2007"><strong>{{ t('loopbaanSport') }}</strong><span>{{ t('loopbaanSport3') }}</span><span>{{ t('loopbaanSport1') }}</span><span>{{ t('loopbaanSport2') }}</span></li>
          <li class="werk" data-jaar="2017"><strong>BALR.</strong><span>{{ t('loopbaanBalr') }}</span></li>
          <li class="eigen" data-jaar="2019"><strong>SLOPEZ</strong><span>{{ t('loopbaanSlopez') }}</span></li>
          <li class="werk zakelijk" data-jaar="2020.5"><strong>{{ t('loopbaanZakelijk') }}</strong><span>{{ t('loopbaanZakelijk1') }}</span></li>
          <li class="werk web" data-jaar="2021.4"><strong>{{ t('loopbaanWeb') }}</strong><span>{{ t('loopbaanWeb1') }}</span><span>{{ t('loopbaanWeb2') }}</span><span>{{ t('loopbaanWeb3') }}</span></li>
          <li class="eigen advies" data-jaar="2024"><strong>{{ t('loopbaanAdvies') }}</strong><span>{{ t('loopbaanAdvies1') }}</span></li>
          <li class="eigen apps" data-jaar="2025"><strong>{{ t('loopbaanApps') }}</strong><span>Sprint Planner, 2025</span><span>DHGate Monitor, 2025</span><span>Diskie, 2026</span></li>
      </ol>
    </div>
  </section>
</template>
