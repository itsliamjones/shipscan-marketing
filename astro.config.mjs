import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import cloudflare from '@astrojs/cloudflare';

// Astro + Tailwind + Cloudflare Pages.
// Site URL is shipscan.io once the domain is wired in Cloudflare Pages.
export default defineConfig({
  site: 'https://shipscan.io',
  output: 'static',
  adapter: cloudflare({ mode: 'directory' }),
  integrations: [
    tailwind({
      // We define tokens in tailwind.config.cjs — let Astro pick them up.
      applyBaseStyles: true,
    }),
  ],
});
