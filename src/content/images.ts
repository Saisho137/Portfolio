import type { StaticImageData } from 'next/image';

import agendaComfama from '@/assets/images/projects/agenda-comfama.webp';
import arka from '@/assets/images/projects/arka.webp';
import beathub from '@/assets/images/projects/beathub.webp';
import kakeibo from '@/assets/images/projects/kakeibo.webp';
import portfolio from '@/assets/images/projects/portfolio.webp';

/**
 * Static imports give next/image the intrinsic size and a content-hashed file.
 * The profile JSONs reference these by id. No blur placeholder: its data URL ships twice in
 * the HTML (markup + RSC payload) for images that load lazily below the hero, and it
 * pushed /es past the ~14.6 KB of TCP's first round trip.
 */
export const projectImages: Record<string, StaticImageData> = {
  'agenda-comfama': agendaComfama,
  arka,
  beathub,
  kakeibo,
  portfolio
};

export const getProjectImage = (id: string): StaticImageData => {
  const image = projectImages[id];

  // Fails the build (prerender) instead of shipping a broken image
  if (!image) throw new Error(`Unknown project image id: "${id}"`);

  return image;
};
