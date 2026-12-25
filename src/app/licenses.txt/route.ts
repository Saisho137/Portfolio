import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Prerendered at build time: the files below are never read on a request
export const dynamic = 'force-static';

// Each path is spelled out at its call: Turbopack would trace the whole project otherwise
const read = (path: string) => readFileSync(path, 'utf8').trim();

/** The license without its first lines, up to the marker: each work has its own copyright */
const from = (marker: string, text: string) => text.slice(text.indexOf(marker));

/**
 * Notices of the third-party work the site serves. MIT, Apache-2.0 and the SIL OFL ask for
 * them in every copy, and neither the minified JS nor the font subsets keep them whole.
 * Only what reaches the browser: dev dependencies are not distributed.
 */
const GROUPS = [
  {
    title: 'JavaScript and icons: MIT License',
    works: [
      'Next.js: Copyright (c) 2025 Vercel, Inc.',
      'React, React DOM, Scheduler: Copyright (c) Meta Platforms, Inc. and affiliates.',
      'process: Copyright (c) 2013 Roman Shtylman <shtylman@gmail.com>',
      'core-js: Copyright (c) 2014-2024 Denis Pushkarev (zloirock.ru)',
      'Feather (the angle brackets of the code icons): Copyright (c) 2013-present Cole Bemis'
    ],
    // Same text as this repository's own license
    text: () => from('Permission is hereby granted', read(join(process.cwd(), 'LICENSE')))
  },
  {
    title: 'JavaScript: Apache License 2.0',
    works: ['@swc/helpers: Copyright 2024 SWC contributors.'],
    text: () => read(join(process.cwd(), 'node_modules/next/dist/compiled/web-vitals/LICENSE'))
  },
  {
    title: 'Fonts: SIL Open Font License 1.1',
    works: [
      'Bricolage Grotesque: Copyright 2022 The Bricolage Grotesque Project Authors (https://github.com/ateliertriay/bricolage)',
      'Caveat: Copyright 2014 The Caveat Project Authors (https://github.com/googlefonts/caveat)',
      'Fragment Mono: Copyright 2022 The Fragment-Mono Project Authors (https://github.com/weiweihuanghuang/fragment-mono)',
      'Martian Mono: Copyright 2021 The Martian Mono Project Authors (https://github.com/evilmartians/mono)',
      'Newsreader: Copyright 2020 The Newsreader Project Authors (http://github.com/productiontype/Newsreader)',
      'Schibsted Grotesk: Copyright 2023 The Schibsted-Grotesk Project Authors (https://github.com/schibsted/schibsted-grotesk)'
    ],
    text: () =>
      from(
        'This Font Software is licensed',
        read(join(process.cwd(), 'src/assets/fonts/og/OFL-FragmentMono.txt'))
      )
  }
];

const RULE = '='.repeat(80);

export function GET() {
  const groups = GROUPS.map(({ title, works, text }) =>
    [RULE, title, RULE, '', ...works.map((work) => `- ${work}`), '', text()].join('\n')
  );
  const body = ['Third-party software and fonts served by this site.', ...groups].join('\n\n');

  return new Response(`${body}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex' }
  });
}
