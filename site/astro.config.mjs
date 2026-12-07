import { defineConfig } from 'astro/config';

// Deploys to https://sunalitalwar.github.io (user site, so no `base`).
export default defineConfig({
  site: 'https://sunalitalwar.github.io',
  output: 'static',
  build: { inlineStylesheets: 'auto' },
  // Pages of the previous site, so old links and search results still land somewhere useful.
  redirects: {
    '/work': '/#hero',
    '/brands': '/#brands',
    '/store-visits': '/#visits',
    '/services': '/#fares',
    '/about': '/#about',
    '/contact': '/#contact',
  },
});
