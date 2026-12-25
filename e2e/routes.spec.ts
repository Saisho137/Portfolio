import { expect, test } from '@playwright/test';

import { LANGS } from './helpers';

test.describe('routes', () => {
  for (const { lang, path, profile } of LANGS) {
    test(`serves the "${lang}" page at ${path}`, async ({ page }) => {
      const response = await page.goto(path);

      expect(response?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      // Accessible name: raw-bw wraps the name in decorative (aria-hidden) brackets
      await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(profile.name);
    });
  }

  test('folds the prefixed default language into / with a permanent redirect', async ({
    request
  }) => {
    const response = await request.get('/en', { maxRedirects: 0 });

    expect(response.status()).toBe(308);
    expect(new URL(response.headers().location ?? '', 'http://x').pathname).toBe('/');
  });

  for (const [path, lang] of [
    ['/privacy', 'en'],
    ['/es/privacy', 'es']
  ] as const) {
    test(`serves the "${lang}" privacy notice at ${path}, out of search results`, async ({
      page
    }) => {
      const response = await page.goto(path);

      expect(response?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    });
  }

  test('folds /en/privacy into /privacy with a permanent redirect', async ({ request }) => {
    const response = await request.get('/en/privacy', { maxRedirects: 0 });

    expect(response.status()).toBe(308);
    expect(new URL(response.headers().location ?? '', 'http://x').pathname).toBe('/privacy');
  });

  for (const path of ['/', '/es', '/privacy']) {
    test(`sends the security headers on ${path}`, async ({ request }) => {
      const headers = (await request.get(path)).headers();

      expect(headers['x-content-type-options']).toBe('nosniff');
      expect(headers['x-frame-options']).toBe('DENY');
      expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
    });
  }

  for (const path of ['/fr', '/es/nope']) {
    test(`answers ${path} with a bilingual 404 that has a language`, async ({ page }) => {
      const response = await page.goto(path);

      expect(response?.status()).toBe(404);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('404');
      await expect(page.getByRole('link', { name: /Ir al inicio/ })).toHaveAttribute('href', '/es');
    });
  }

  test('serves the third-party licenses as plain text', async ({ request }) => {
    const response = await request.get('/licenses.txt');

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('text/plain');
    expect(response.headers()['x-robots-tag']).toBe('noindex');
    expect(await response.text()).toContain('SIL OPEN FONT LICENSE');
  });

  test('lists both languages with hreflang in the sitemap', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();

    expect(sitemap.match(/<loc>/g)).toHaveLength(2);
    expect(sitemap).toContain('hreflang="x-default"');
  });
});
