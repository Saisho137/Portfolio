import { describe, expect, it } from 'vitest';

import nextConfig from '../next.config';

describe('next.config', () => {
  it('308s every path of the old Vercel domain to the same path on the new one', async () => {
    const [root, rest] = (await nextConfig.redirects?.()) ?? [];

    expect(root).toMatchObject({
      source: '/',
      destination: 'https://santiago-betancur-duque.vercel.app/',
      permanent: true,
      has: [{ type: 'host', value: 'portfolio-six-blond-30.vercel.app' }]
    });
    expect(rest).toMatchObject({
      source: '/:path*',
      destination: 'https://santiago-betancur-duque.vercel.app/:path*',
      permanent: true
    });
  });

  it('serves the default language at `/` and folds its prefixed URL into it', async () => {
    const redirects = (await nextConfig.redirects?.()) ?? [];
    const rewrites = await nextConfig.rewrites?.();

    expect(redirects).toContainEqual({ source: '/en', destination: '/', permanent: true });
    expect(rewrites).toHaveProperty(
      'beforeFiles',
      expect.arrayContaining([{ source: '/', destination: '/en' }])
    );
  });

  it('does the same for the other pages: /privacy is English, /en/privacy folds into it', async () => {
    const redirects = (await nextConfig.redirects?.()) ?? [];
    const rewrites = await nextConfig.rewrites?.();

    expect(redirects).toContainEqual({
      source: '/en/privacy',
      destination: '/privacy',
      permanent: true
    });
    expect(rewrites).toHaveProperty(
      'beforeFiles',
      expect.arrayContaining([{ source: '/privacy', destination: '/en/privacy' }])
    );
  });

  it('sends the security headers on every path', async () => {
    const [rule, ...rest] = (await nextConfig.headers?.()) ?? [];
    const headers = Object.fromEntries(rule?.headers.map(({ key, value }) => [key, value]) ?? []);

    expect(rest).toEqual([]);
    expect(rule?.source).toBe('/:path*');
    expect(headers).toMatchObject({
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Cross-Origin-Opener-Policy': 'same-origin'
    });
    expect(headers['Content-Security-Policy']).toContain("frame-ancestors 'none'");
    // A script-src would block Next's inline scripts and GA on the prerendered pages
    expect(headers['Content-Security-Policy']).not.toContain('script-src');
  });

  it('serves AVIF to browsers that accept it, WebP otherwise', () => {
    expect(nextConfig.images?.formats).toEqual(['image/avif', 'image/webp']);
  });

  it('never offers srcset widths above the 1920 px image masters', () => {
    const widths = [
      ...(nextConfig.images?.deviceSizes ?? []),
      ...(nextConfig.images?.imageSizes ?? [])
    ];

    expect(Math.max(...widths)).toBe(1920);
  });
});
