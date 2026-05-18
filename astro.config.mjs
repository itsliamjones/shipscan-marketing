import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

// Astro + Tailwind, deployed to Cloudflare Pages.
//
// Site URL is shipscan.io once the domain is wired in Cloudflare Pages.
//
// Output is fully static — every page is pre-rendered at build time. Dynamic
// behaviour (HMAC-validated publish receiver, future JSON schema endpoint)
// lives in `functions/` as Cloudflare Pages Functions, which CF serves
// alongside the static output without needing an Astro adapter.
export default defineConfig({
  site: 'https://shipscan.io',
  output: 'static',
  integrations: [
    tailwind({
      // We define tokens in tailwind.config.cjs — let Astro pick them up.
      applyBaseStyles: true,
    }),
  ],
});
