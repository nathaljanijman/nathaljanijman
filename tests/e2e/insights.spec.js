const path = require('path');
const { test, expect } = require('@playwright/test');
const { bouw } = require('../../scripts/build-insights.js');

const metArtikelen = bouw(path.join(__dirname, '../fixtures/insights'));

// Toont de site zoals die is met de testartikelen, op dezelfde adressen als Cloudflare
async function metFixtures(page) {
  await page.route(u => u.port === '8080', route => {
    const pad = new URL(route.request().url()).pathname.slice(1).replace(/^(nl|en)?$/, 'index.html');
    const body = metArtikelen.get(pad) || metArtikelen.get(`${pad}.html`);
    return body ? route.fulfill({ body, contentType: 'text/html; charset=utf-8' }) : route.continue();
  });
}
const gegevens = async page => (await page.locator('script[type="application/ld+json"]').allTextContents()).map(s => JSON.parse(s));

test.describe('Insights zonder artikelen', () => {
  for (const [taal, kop] of [['nl', 'Een applicatie opzetten'], ['en', 'Setting up an application']]) {
    test(`toont onderwerpen zonder links en blijft uit Google (${taal})`, async ({ page }) => {
      await page.goto(`/${taal}/insights.html`);
      await expect(page.locator('html')).toHaveAttribute('lang', taal);
      await expect(page.locator('.insight h2').first()).toHaveText(kop);
      await expect(page.locator('.insight a')).toHaveCount(0);
      await expect(page.locator('.kruimels li')).toHaveText(['Home', 'Insights']);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow');
    });
  }

  test('staat nog niet in het menu van de homepage en niet in de sitemap', async ({ page, request }) => {
    await page.goto('/');
    await expect(page.locator('[data-insights-link]')).toHaveCount(0);
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1])).toEqual(['https://nathaljanijman.com/', 'https://nathaljanijman.com/portfolio-website']);
    expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: https://nathaljanijman.com/sitemap.xml');
    await page.goto('/404.html');
    await expect(page.locator('h1')).toHaveText('Deze pagina bestaat niet');
    await expect(page.locator('a[href*="insights"]')).toHaveCount(0);
  });
});

test.describe('Insights met artikelen', () => {
  test.beforeEach(({ page }) => metFixtures(page));

  test('elke kaart heeft een knop naar het artikel, nieuwste eerst, zonder concepten', async ({ page }) => {
    await page.goto('/nl/insights');
    await expect(page.locator('.insight h2')).toHaveText(['Testartikel met <tekens> & "aanhalingstekens"', 'Tweede testartikel']);
    await expect(page.locator('.insight-knop')).toHaveCount(2);
    await page.locator('.insight-knop').first().click();
    await expect(page).toHaveURL(/\/nl\/insights\/testartikel$/);
    await expect(page.locator('.kruimels li')).toHaveCount(3);
    await page.locator('.kruimels a', { hasText: 'Insights' }).click();
    await expect(page).toHaveURL(/\/nl\/insights$/);
  });

  test('artikel staat zonder JavaScript in de HTML, met gegevens voor zoekmachines', async ({ page }) => {
    const html = metArtikelen.get('nl/insights/testartikel.html');
    expect(html).toContain('<h2>Tussenkop</h2>');
    await page.goto('/nl/insights/testartikel');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://nathaljanijman.com/nl/insights/testartikel');
    await expect(page.locator('link[hreflang="en"]')).toHaveAttribute('href', 'https://nathaljanijman.com/en/insights/test-article');
    const [kruimels, artikel] = await gegevens(page);
    expect(kruimels.itemListElement.map(k => k.position)).toEqual([1, 2, 3]);
    expect(artikel).toMatchObject({ '@type': 'BlogPosting', headline: 'Testartikel met <tekens> & "aanhalingstekens"', datePublished: '2027-01-10', dateModified: '2027-01-12' });
    const beeld = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect((await page.request.get(new URL(beeld).pathname)).status()).toBe(200);
  });

  test('taalwissel gaat naar hetzelfde artikel', async ({ page }) => {
    await page.goto('/nl/insights/testartikel');
    await page.locator('#languageToggle').click();
    await page.locator('.lang-option[lang="en"]').click();
    await expect(page.locator('h1')).toHaveText('Test article');
  });

  test('de homepage opent in de taal van het artikel', async ({ page }) => {
    await page.goto('/en/insights/test-article');
    await page.goto('/');
    await expect(page.locator('.nav-menu .nav-link').nth(1)).toHaveText('Work');
  });

  test('thumbnails bewegen niet', async ({ page }) => {
    await page.goto('/nl/insights');
    await page.locator('.insight').first().hover();
    const stijl = await page.locator('.insight img').first().evaluate(el => {
      const s = getComputedStyle(el);
      return [s.transform, s.animationName, document.getAnimations().filter(a => el.contains(a.effect.target)).length];
    });
    expect(stijl).toEqual(['none', 'none', 0]);
  });

  test('sitemap, llms.txt en het menu van de homepage noemen Insights', async ({ page }) => {
    expect(metArtikelen.get('sitemap.xml')).toContain('<loc>https://nathaljanijman.com/nl/insights/testartikel</loc>');
    expect(metArtikelen.get('llms.txt')).toContain('https://nathaljanijman.com/en/insights/test-article');
    expect([...metArtikelen.values()].join('')).not.toContain('/insights/concept');
    await page.goto('/en');
    await expect(page.locator('.nav-menu [data-insights-link]')).toHaveAttribute('href', '/en/insights');
    await page.locator('#languageToggle').click();
    await page.locator('.lang-option[data-lang="nl"]').click();
    await expect(page.locator('.nav-menu [data-insights-link]')).toHaveAttribute('href', '/nl/insights');
  });
});
