/**
 * Turns screenshots (PNG, JPEG, ...) into the WebP masters next/image resizes from.
 * The masters are not what visitors download (Vercel serves AVIF/WebP variants sized by
 * `sizes`): they only need enough pixels for the largest variant. A card is at most 34rem,
 * so a 3x screen asks for the 1920 px variant; quality 90 keeps them visually lossless
 * before the second encode.
 *
 * Crops to the card's 16:10 the way its CSS does (object-fit: cover, object-position: top):
 * sides evenly, the bottom first. A 16:9 export (PostSpark's free tier) loses only the
 * background at its sides, and the master holds exactly what the card shows.
 *
 * Usage: npm run images -- path/to/kakeibo.png [more files]
 * Writes src/assets/images/projects/<file name>.webp (metadata stripped).
 */
import { basename, extname, join } from 'node:path';

import sharp from 'sharp';

const OUT_DIR = join(import.meta.dirname, '../src/assets/images/projects');
const MAX_WIDTH = 1920;
const ASPECT_RATIO = 16 / 10;
const QUALITY = 90;

const optimize = async (file: string) => {
  const out = join(OUT_DIR, `${basename(file, extname(file))}.webp`);
  const { width: sourceWidth = 0, height: sourceHeight = 0 } = await sharp(file).metadata();
  // Never upscale: the widest 16:10 box that fits in the source, capped at MAX_WIDTH
  const width = Math.min(MAX_WIDTH, sourceWidth, Math.floor(sourceHeight * ASPECT_RATIO));
  const height = Math.round(width / ASPECT_RATIO);
  const { size } = await sharp(file)
    .resize({ width, height, fit: 'cover', position: 'top' })
    .webp({ quality: QUALITY, effort: 6 })
    .toFile(out);

  return `${out}: ${width}×${height}, ${Math.round(size / 1024)} KB`;
};

const files = process.argv.slice(2);

if (files.length === 0) {
  console.error('Usage: npm run images -- <image> [more images]');
  process.exit(1);
}

// sharp runs each image on libvips' own thread pool: no need to go one by one
const results = await Promise.all(files.map(optimize));
process.stdout.write(`${results.join('\n')}\n`);
