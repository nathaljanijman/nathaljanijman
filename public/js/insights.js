// Insights: taalmenu en link kopieren. De pagina werkt ook zonder JavaScript.
(function () {
    // De homepage leest deze keuze, want /nl en /en sturen daar allebei door naar /
    const onthoud = taal => {
        try { localStorage.setItem('preferredLanguage', taal); } catch { /* geen opslag */ }
    };
    if (location.pathname.includes('/insights')) onthoud(document.documentElement.lang);
    document.querySelectorAll('.lang-option, .footer-lang-btn').forEach(a => {
        a.addEventListener('click', () => onthoud(a.hreflang));
    });

    const knop = document.getElementById('languageToggle');
    const menu = document.getElementById('languageDropdown');
    const zet = open => {
        menu.classList.toggle('active', open);
        knop.setAttribute('aria-expanded', String(open));
    };
    if (knop && menu) {
        document.addEventListener('click', e => {
            zet(knop.contains(e.target) && !menu.classList.contains('active'));
        });
        document.addEventListener('keydown', e => { if (e.key === 'Escape') zet(false); });
    }
    const kopie = document.getElementById('kopieerLink');
    if (kopie && navigator.clipboard) {
        kopie.hidden = false;
        kopie.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(kopie.dataset.url);
                kopie.textContent = kopie.dataset.klaar;
            } catch {
                kopie.textContent = kopie.dataset.url;
            }
        });
    }
})();
