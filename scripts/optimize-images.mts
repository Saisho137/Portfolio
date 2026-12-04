/**
 * Turns screenshots (PNG, JPEG, ...) into the WebP masters next/image resizes from.
 * The masters are not what visitors download (Vercel serves AVIF/WebP variants sized by
 * `sizes`): they only need enough pixels for the largest variant. A card is at most 34rem,
 * so a 3x screen asks for the 1920 px variant; quality 90 keeps them visually lossless
 * before the second encode.
 *
 * Usage: npm run images -- path/to/kakeibo.png [more files]
 * Writes src/assets/images/projects/<file name>.webp (metadata stripped).
 */
import { basename, extname, join } from 'node:path';

import sharp from 'sharp';

const OUT_DIR = join(import.meta.dirname, '../src/assets/images/projects');
const MAX_WIDTH = 1920;
const QUALITY = 90;

const files = process.argv.slice(2);

if (files.length === 0) {
  console.error('Usage: npm run images -- <image> [more images]');
  process.exit(1);
}

for (const file of files) {
  const out = join(OUT_DIR, `${basename(file, extname(file))}.webp`);
  const { width, height, size } = await sharp(file)
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: QUALITY, effort: 6 })
    .toFile(out);

  process.stdout.write(`${out}: ${width}×${height}, ${Math.round(size / 1024)} KB\n`);
}
