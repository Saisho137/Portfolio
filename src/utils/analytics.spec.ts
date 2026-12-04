import { afterEach, describe, expect, it, vi } from 'vitest';

import { isAnalyticsEnabled, trackEvent } from './analytics';

describe('trackEvent', () => {
  afterEach(() => {
    delete window.dataLayer;
  });

  it('queues a GA4 event with its parameters once the GA snippet set up the dataLayer', () => {
    window.dataLayer = [];

    trackEvent('skin_change', { skin: 'brutalist' });

    // gtag.js ignores arrays: each command must be an `arguments` object
    const [command] = window.dataLayer;
    expect(Object.prototype.toString.call(command)).toBe('[object Arguments]');
    expect(Array.from(command as ArrayLike<unknown>)).toEqual([
      'event',
      'skin_change',
      { skin: 'brutalist' }
    ]);
  });

  it('does nothing without the GA snippet (dev, previews, tests)', () => {
    trackEvent('email_copy', {});

    expect(window.dataLayer).toBeUndefined();
  });
});

describe('isAnalyticsEnabled', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each([
    ['production', true],
    ['preview', false],
    [undefined, false]
  ])('is %s → %s (only the production deployment reports)', (env, enabled) => {
    vi.stubEnv('VERCEL_ENV', env);

    expect(isAnalyticsEnabled()).toBe(enabled);
  });
});
