const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const PUBLIC = path.join(__dirname, '../../public');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const CSP = [...fs.readFileSync(path.join(PUBLIC, '_headers'), 'utf8').matchAll(/Content-Security-Policy: (.*)/g)].pop()[1];

// Stand-in for array.js that records what the site asks PostHog to do.
const STUB = `window.posthog = { calls: [],
    init(...a) { this.calls.push(['init', ...a]); },
    capture(...a) { this.calls.push(['capture', ...a]); } };`;

// Serves public/ on any host with the real CSP, so nothing leaves the machine
async function serve(context, { key = 'phc_test' } = {}) {
    const sent = [];
    await context.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
    await context.route('**/*', async route => {
        const url = new URL(route.request().url());
        if (url.hostname.endsWith('posthog.com')) {
            sent.push(url.href);
            if (url.pathname === '/static/array.js') {
                return route.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: STUB });
            }
            return route.fulfill({ json: {}, headers: { 'access-control-allow-origin': '*' } });
        }
        if (!/nathaljanijman\.(com|pages\.dev)$/.test(url.hostname)) return route.abort();
        let file = decodeURIComponent(url.pathname);
        if (['/', '/nl', '/en'].includes(file)) file = '/index.html';
        if (!path.extname(file)) file += '.html';
        if (!fs.existsSync(path.join(PUBLIC, file))) file = file.replace(/^\/(nl|en)\//, '/');
        file = path.join(PUBLIC, file);
        if (!fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
        let body = fs.readFileSync(file);
        if (file.endsWith('posthog-init.js')) body = String(body).replace(/POSTHOG_KEY = '.*?'/, `POSTHOG_KEY = '${key}'`);
        return route.fulfill({ body, contentType: TYPES[path.extname(file)], headers: { 'content-security-policy': CSP } });
    });
    return sent;
}

test.describe('PostHog', () => {
    for (const pagina of ['/nl', '/nl/portfolio-website', '/nl/insights']) {
        test(`start zonder cookies op de livesite: ${pagina}`, async ({ page, context }) => {
            await serve(context);
            await page.goto(`https://nathaljanijman.com${pagina}`);
            await page.waitForFunction(() => window.posthog?.calls?.some(c => c[0] === 'init'));
            const [name, key, config] = await page.evaluate(() => window.posthog.calls[0]);
            expect([name, key]).toEqual(['init', 'phc_test']);
            expect(config).toMatchObject({ api_host: 'https://eu.i.posthog.com', cookieless_mode: 'always' });
        });
    }

    test('krijgt dezelfde events als Google Analytics', async ({ page, context }) => {
        await serve(context);
        await page.goto('https://nathaljanijman.com/nl');
        await page.waitForFunction(() => window.posthog?.calls);
        await page.evaluate(() => openContactChoiceModal('geheim bericht'));
        await expect.poll(() => page.evaluate(() => window.posthog.calls.map(c => c[1]))).toContain('contact_choice_modal_open');
        expect(JSON.stringify(await page.evaluate(() => window.posthog.calls))).not.toContain('geheim bericht');
    });

    test('blijft uit op staging, na opt-out en zonder sleutel', async ({ browser }) => {
        for (const [host, key, optOut] of [
            ['staging.nathaljanijman.com', 'phc_test', false],
            ['nathaljanijman.com', 'phc_test', true],
            ['nathaljanijman.com', '', false]
        ]) {
            const context = await browser.newContext();
            const sent = await serve(context, { key });
            if (optOut) await context.addInitScript(() => localStorage.setItem('ga-opt-out', 'true'));
            const page = await context.newPage();
            await page.goto(`https://${host}/nl`);
            await page.waitForFunction(() => typeof posthogTrack === 'function' && document.readyState === 'complete');
            expect(sent).toEqual([]);
            await context.close();
        }
    });
});
