import Script from 'next/script';

import { GA_INIT_SCRIPT, GA_SCRIPT_URL } from '@/utils/analytics';

/**
 * GA4 without Tag Manager. gtag.js (~180 KB, half of it unused) loads when the browser is
 * idle after `load` (lazyOnload), so it never competes with the page for the network or the
 * main thread. Nothing is lost meanwhile: the inline snippet (no request) creates the
 * dataLayer at once, and the page view and any event wait there until gtag.js sends them.
 * Trade-off: a visit that leaves before the idle period isn't counted.
 */
const Analytics = () => (
  <>
    <script id='ga-init' dangerouslySetInnerHTML={{ __html: GA_INIT_SCRIPT }} />
    <Script id='ga' src={GA_SCRIPT_URL} strategy='lazyOnload' />
  </>
);

export default Analytics;
