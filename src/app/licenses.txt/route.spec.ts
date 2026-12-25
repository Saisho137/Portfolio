import { readdirSync, readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { GET } from './route';

/** Families every skin loads with next/font: `Fragment_Mono` → `Fragment Mono` */
const skinFonts = () =>
  readdirSync('src/skins', { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .flatMap(({ name }) => {
      const source = readFileSync(`src/skins/${name}/fonts.ts`, 'utf8');
      const names = /import \{([^}]+)\} from 'next\/font\/google'/.exec(source)?.[1] ?? '';

      return names.split(',').map((font) => font.trim().replaceAll('_', ' '));
    });

describe('licenses.txt', () => {
  it('is plain text, out of search results', () => {
    const { headers } = GET();

    expect(headers.get('content-type')).toBe('text/plain; charset=utf-8');
    expect(headers.get('x-robots-tag')).toBe('noindex');
  });

  it('carries the full text of each license', async () => {
    const text = await GET().text();

    expect(text).toContain('Permission is hereby granted, free of charge');
    expect(text).toContain('TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION');
    expect(text).toContain('SIL OPEN FONT LICENSE Version 1.1');
    // The MIT text comes from this repository's license: its copyright must not leak in
    expect(text).not.toContain('Santiago');
  });

  it('credits every font the skins load', async () => {
    const text = await GET().text();
    const fonts = skinFonts();

    expect(fonts).toHaveLength(6);
    fonts.forEach((font) => expect(text).toContain(`- ${font}: Copyright`));
  });
});
