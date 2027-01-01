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
});
