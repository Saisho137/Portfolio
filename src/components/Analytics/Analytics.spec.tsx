import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { GA_INIT_SCRIPT, GA_MEASUREMENT_ID } from '@/utils/analytics';

import Analytics from './Analytics';

// next/script only injects on the client: render its props to check the loading strategy
vi.mock('next/script', () => ({
  default: ({ src, strategy }: { src: string; strategy: string }) => (
    <meta data-src={src} data-strategy={strategy} />
  )
}));

const render = () =>
  new DOMParser().parseFromString(renderToStaticMarkup(<Analytics />), 'text/html');

describe('Analytics', () => {
  afterEach(() => {
    delete window.dataLayer;
  });

  it('loads gtag.js when the browser is idle, not right after hydration', () => {
    const gtag = render().querySelector('meta[data-src]');

    expect(gtag?.getAttribute('data-src')).toBe(
      `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`
    );
    expect(gtag?.getAttribute('data-strategy')).toBe('lazyOnload');
  });

  it('inlines the snippet that queues the page view until gtag.js arrives', () => {
    expect(render().getElementById('ga-init')?.textContent).toBe(GA_INIT_SCRIPT);

    // eslint-disable-next-line @typescript-eslint/no-implied-eval -- runs our own constant
    (new Function(GA_INIT_SCRIPT) as () => void)();

    const commands = (window.dataLayer ?? []).map((command) =>
      Array.from(command as ArrayLike<unknown>)
    );
    expect(commands).toEqual([
      ['js', expect.any(Date)],
      ['config', GA_MEASUREMENT_ID]
    ]);
  });
});
