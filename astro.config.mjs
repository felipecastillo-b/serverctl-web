// @ts-check
import { defineConfig } from 'astro/config';

// Served from the root of the custom domain: https://serverctl.opencodex.app/
// If the site is ever served from a subpath, add `base: '/<path>'`.
export default defineConfig({
  output: 'static',
  site: 'https://serverctl.opencodex.app',
});
