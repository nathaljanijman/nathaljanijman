// Extra animaties voor de homepage. Geen library nodig.
// Na DOMContentLoaded, zodat translations.js de teksten al heeft ingevuld.
document.addEventListener('DOMContentLoaded', () => {
    const $$ = (s, el = document) => [...el.querySelectorAll(s)];
    const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const toneel = document.querySelector('.dk-toneel');

    // Diskie reageert op een tik, ook als beweging uit staat (dan alleen tekst)
    if (toneel) {
        const bel = toneel.querySelector('.dk-bel');
        const tegels = $$('.dk-tegel', toneel);
        const begroeting = bel.textContent;
        tegels.forEach(t => t.addEventListener('click', () => {
            const aan = t.getAttribute('aria-pressed') !== 'true';
            tegels.forEach(x => x.setAttribute('aria-pressed', String(x === t && aan)));
            toneel.classList.toggle('speelt', aan);
            bel.textContent = aan ? t.dataset.zegt : begroeting;
        }));
    }
    if (rustig) return;
    document.documentElement.classList.add('beweegt');

    const inBeeld = (els, doe, drempel = 0.4) => {
        const io = new IntersectionObserver(es => es.forEach(e => {
            if (e.isIntersecting) { io.unobserve(e.target); doe(e.target); }
        }), { threshold: drempel });
        els.forEach(el => io.observe(el));
    };

    // 1. Naam letter voor letter, tenzij de gewone fade al begonnen is
    const naam = document.querySelector('.hero-name');
    if ((naam.getAnimations()[0]?.currentTime ?? 0) < 1000) {
        const tekst = naam.textContent.trim();
        naam.setAttribute('aria-label', tekst);
        let i = 0;
        naam.replaceChildren(...tekst.split(' ').flatMap((woord, w) => {
            const span = document.createElement('span');
            span.ariaHidden = 'true';
            span.style.whiteSpace = 'nowrap';
            for (const c of woord) {
                const l = document.createElement('span');
                l.className = 'lt';
                l.style.setProperty('--i', i++);
                l.textContent = c;
                span.append(l);
            }
            return w ? [' ', span] : [span];
        }));
        naam.classList.add('letters');
    }

    // 2. Cijfers tellen op; "60M+" en "11.000+" houden hun vorm
    inBeeld($$('.impact-number, .stat-number'), el => {
        const eind = el.textContent, m = eind.match(/^([\d.]+)(\D*)$/);
        if (!m) return;
        const doel = +m[1].replace(/\./g, ''), punt = m[1].includes('.');
        el.style.minWidth = el.offsetWidth + 'px';
        const start = performance.now();
        const stap = nu => {
            const t = Math.min(1, (nu - start) / 1200), v = Math.round(doel * (1 - (1 - t) ** 4));
            el.textContent = t < 1 ? (punt ? v.toLocaleString('nl-NL') : v) + m[2] : eind;
            if (t < 1) requestAnimationFrame(stap);
        };
        requestAnimationFrame(stap);
    }, 0.8);

    // 3. Titelstrepen en contacticonen
    const wachters = [...$$('.section-title'), ...$$('.contact-option-card')];
    $$('.contact-option-card .option-icon svg > *').forEach(p => p.setAttribute('pathLength', '1'));
    wachters.forEach(el => el.classList.add('wacht'));
    inBeeld(wachters, el => el.classList.remove('wacht'));

    // 4. Licht langs de kaartrand
    document.addEventListener('pointermove', e => {
        const k = e.target.closest?.('.project-card, .contact-option-card');
        if (!k) return;
        const r = k.getBoundingClientRect();
        k.style.setProperty('--x', e.clientX - r.left + 'px');
        k.style.setProperty('--y', e.clientY - r.top + 'px');
    }, { passive: true });

    // 5. Kaarten schuiven naar hun nieuwe plek bij filteren en "toon meer"
    const kaarten = $$('.project-card');
    document.addEventListener('click', e => {
        if (!e.target.closest('.filter-btn, .show-more-btn')) return;
        const oud = new Map(kaarten.filter(k => k.offsetParent).map(k => [k, k.getBoundingClientRect()]));
        setTimeout(() => kaarten.forEach(k => {
            const was = oud.get(k);
            if (!k.offsetParent || k.classList.contains('hidden-project') && !was) return;
            const nu = k.getBoundingClientRect();
            const van = was
                ? { transform: `translate(${was.left - nu.left}px,${was.top - nu.top}px)` }
                : { opacity: 0, transform: 'scale(.96)' };
            k.animate([van, { transform: 'none' }], { duration: 550, easing: 'cubic-bezier(.16,1,.3,1)' });
        }));
    }, true);

    // 6. Bio per woord
    const alineas = $$('.about-text > p');
    const knip = p => {
        if (p.querySelector('.wd')) return;
        p.replaceChildren(...p.textContent.trim().split(/\s+/).flatMap(w => {
            const s = document.createElement('span');
            s.className = 'wd';
            s.textContent = w;
            return [s, ' '];
        }));
    };
    alineas.forEach(p => new MutationObserver(() => { knip(p); ververs(); }).observe(p, { childList: true }));

    // 7. Alles wat meeloopt met het scrollen, in een frame gebundeld
    const held = document.querySelector('.hero-simple');
    const baan = document.querySelector('.dk-baan');
    const stappen = $$('li:not(.dk-schijf)', baan);
    const band = document.querySelector('.ticker-wrapper');
    const smal = matchMedia('(max-width: 768px)');
    let vorige = scrollY, tempo = 1, bezig = false, verst = 0;

    function ververs() {
        const h = innerHeight;
        if (scrollY < h) held.style.setProperty('--sy', scrollY);
        const r = baan.getBoundingClientRect();
        if (r.height) {
            const lengte = smal.matches ? r.height : h * 0.35;
            verst = Math.max(verst, Math.min(1, Math.max(0, (h * 0.85 - r.top) / lengte)));
            baan.style.setProperty('--p', verst);
            stappen.forEach((s, n) => s.classList.toggle('straks', verst < n / stappen.length + 0.04));
        }
        alineas.forEach(p => {
            const q = p.getBoundingClientRect(), w = $$('.wd', p);
            const deel = (h * 0.82 - q.top) / (q.height + h * 0.12);
            w.forEach((s, n) => s.classList.toggle('uit', n / w.length > deel));
        });
    }
    function frame() {
        const v = Math.abs(scrollY - vorige);
        vorige = scrollY;
        tempo += (1 + Math.min(7, v / 7) - tempo) * 0.12;
        band.getAnimations().forEach(a => { a.playbackRate = tempo; });
        ververs();
        if (v || tempo > 1.02) requestAnimationFrame(frame); else bezig = false;
    }
    const wek = () => { if (!bezig) { bezig = true; requestAnimationFrame(frame); } };
    addEventListener('scroll', wek, { passive: true });
    addEventListener('resize', wek);
    alineas.forEach(knip);
    ververs();

    // 8. Diskie zwaait als hij in beeld komt; buiten beeld staat alles stil
    if (toneel) inBeeld([toneel], () => toneel.classList.add('zwaait'), 0.5);
    new IntersectionObserver(es => es.forEach(e => {
        e.target.getAnimations({ subtree: true }).forEach(a => e.isIntersecting ? a.play() : a.pause());
    })).observe(document.querySelector('.ticker-section'));
});
