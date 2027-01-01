// Homepage: laat de menulink naar Insights de taal in het adres volgen.
// translations.js zet /nl of /en in het adres; bij wisselen van taal laadt de pagina opnieuw.
(function () {
    const zet = () => {
        const taal = window.location.pathname.startsWith('/en') ? 'en' : 'nl';
        document.querySelectorAll('[data-insights-link]').forEach(a => { a.href = `/${taal}/insights`; });
    };
    zet();
    window.addEventListener('load', zet);
})();
