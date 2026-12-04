/**
 * Navigates the current tab. A module of its own so specs can mock it: jsdom's
 * `location` can't be stubbed or spied on in Vitest's VM pool.
 */
export const openUrl = (url: string) => window.location.assign(url);
