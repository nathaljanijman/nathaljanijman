// PostHog (EU cloud), next to Google Analytics. Load after ga-init.js: it reuses
// that file's live-host check, bot detection and opt-out (gaOptOut() stops both).
//
// Cookieless: nothing is stored in the visitor's browser. This needs "Enable
// cookieless tracking" in PostHog (Settings > Project > Web analytics);
// without it PostHog does not count these visitors.

// Project token (phc_...). Public by design. Empty = PostHog stays off.
const POSTHOG_KEY = '';

const posthogActive = POSTHOG_KEY !== '' && isProductionHost && !gaOptOut && !detectedBot;
const posthogQueue = [];
let posthogReady = false;

// Used by analytics.js and script.js, so each event goes to GA and PostHog
function posthogTrack(eventName, eventParams = {}) {
    if (!posthogActive) return;
    if (posthogReady) {
        window.posthog.capture(eventName, eventParams);
    } else {
        posthogQueue.push([eventName, eventParams]);
    }
}

if (posthogActive) {
    const script = document.createElement('script');
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = 'https://eu-assets.i.posthog.com/static/array.js';
    script.addEventListener('load', () => {
        window.posthog.init(POSTHOG_KEY, {
            api_host: 'https://eu.i.posthog.com',
            defaults: '2026-05-30',
            cookieless_mode: 'always',
            person_profiles: 'never',
            disable_session_recording: true,
            disable_surveys: true
        });
        posthogReady = true;
        posthogQueue.splice(0).forEach(([name, params]) => posthogTrack(name, params));
    });
    document.head.appendChild(script);
}
