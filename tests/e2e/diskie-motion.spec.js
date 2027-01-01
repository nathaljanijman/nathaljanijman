const { test, expect } = require('@playwright/test');

test.describe('Diskie en animaties', () => {
  test('Diskie reageert op een tik en stopt bij de tweede', async ({ page }) => {
    await page.goto('/');
    const tegel = page.locator('.dk-l');
    await tegel.click();
    await expect(tegel).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.dk-bel')).toHaveText('Hier zijn liedjes.');
    await tegel.click();
    await expect(page.locator('.dk-bel')).toHaveText('Hoi! Ik ben Diskie.');
  });

  test('Diskie is vertaald en valt onder Ondernemerschap', async ({ page }) => {
    await page.goto('/?lang=en');
    await expect(page.locator('.diskie h3')).toHaveText('Diskie - Listening app for children');
    await page.locator('.filter-btn[data-filter="product-owner"]').click();
    await expect(page.locator('.diskie')).toBeHidden();
    await page.locator('.filter-btn[data-filter="entrepreneurship"]').click();
    await expect(page.locator('.diskie')).toBeVisible();
  });

  test('cijfers eindigen op hun oorspronkelijke waarde', async ({ page }) => {
    await page.goto('/');
    const cijfer = page.locator('.impact-number', { hasText: '11.000+' });
    await page.locator('.project-card[data-category="product-owner"] .project-impact').first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(1600);
    await expect(cijfer).toBeVisible();
  });

  test('geen beweging bij prefers-reduced-motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('.hero-name')).toHaveText('Nathalja Nijman');
    await expect(page.locator('html')).not.toHaveClass(/beweegt/);
    await expect(page.locator('.hero-name .lt')).toHaveCount(0);
  });

  test('Diskie linkt naar de eigen website', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.diskie .project-link')).toHaveAttribute('href', 'https://diskie.app');
  });

  test('Loopbaan is vertaald en verschijnt tijdens het scrollen', async ({ page }) => {
    await page.goto('/?lang=en');
    const punten = page.locator('.lb-baan li');
    await expect(punten).toHaveCount(7);
    await expect(punten.nth(1)).toContainText('Product owner, 2017 to 2020');
    await expect(punten.last()).toHaveClass(/straks/);
    await page.locator('.projects-header').scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 600);
    await expect(punten.last()).not.toHaveClass(/straks/);
  });

  test('Loopbaan staat direct compleet bij minder beweging', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('.lb-baan li.straks')).toHaveCount(0);
  });

  test('Onderdelen delen een kantlijn op telefoon', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.waitForLoadState('load');
    for (const el of ['.projects .section-title', '.project-card.diskie', '.about-image', '.contact-option-card']) {
      await expect.poll(async () => Math.round((await page.locator(el).first().boundingBox()).x)).toBe(24);
    }
  });
});
