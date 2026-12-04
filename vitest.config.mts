import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vitest/config';

// Next turns image imports into StaticImageData; Vite would give a plain URL string
const staticImages = (): Plugin => ({
  name: 'next-static-images',
  enforce: 'pre',
  load(id) {
    if (!/\.(png|jpe?g|webp|avif|gif)$/.test(id)) return;

    return `export default ${JSON.stringify({
      src: id,
      width: 1600,
      height: 1000,
      blurDataURL: 'data:image/png;base64,'
    })};`;
  }
});

const SPECS = ['src/**/*.spec.{ts,tsx}'];
/** Specs marked `@vitest-environment node` */
const NODE_SPECS = ['src/app/**/opengraph-image.spec.tsx'];

export default defineConfig({
  plugins: [react(), staticImages()],
  resolve: {
    alias: { '@': new URL('./src', import.meta.url).pathname }
  },
  test: {
    environment: 'jsdom',
    // vmThreads reuses one worker per thread and runs each file in a fresh VM context
    // instead of a fresh process + jsdom: about a third less wall-clock time. Specs in the
    // `node` environment stay in forks: the VM context breaks Node's URL for next/og.
    // `include` lives in each project: with `extends`, Vitest concatenates the root one
    projects: [
      {
        extends: true,
        // e2e/ belongs to Playwright
        test: { name: 'dom', pool: 'vmThreads', include: SPECS, exclude: NODE_SPECS }
      },
      { extends: true, test: { name: 'node', pool: 'forks', include: NODE_SPECS } }
    ],
    setupFiles: ['./vitest.setup.ts'],
    clearMocks: true,
    restoreMocks: true,
    // Keep CSS Module class names readable in test output
    css: { modules: { classNameStrategy: 'non-scoped' } },
    coverage: {
      enabled: true,
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.{spec,test}.{ts,tsx}', 'src/**/index.ts', 'src/test/**'],
      reporter: ['text', 'html', 'lcov'],
      thresholds: { lines: 85, statements: 85, functions: 85, branches: 80 }
    }
  }
});
