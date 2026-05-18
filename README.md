# shipscan-marketing

Marketing site for [ShipScan](https://shipscan.io) — UK shipment visibility platform for big-and-bulky ecomm.

Astro 4 + Tailwind, deployed to Cloudflare Pages. Domain target: `shipscan.io`.

## Scaffolding status

This repo was scaffolded on 2026-05-18 alongside the carrier accountability Phase 1 build in the main monorepo (`ai/sprint-2a-carrier-accountability` branch). It covers the basic structure + the locked framing decisions; full content fill-in happens in Ralph stories 2a.18 and 2a.19.

**What's here:**
- Astro + Tailwind setup, design tokens ported from `~/lab/ventures/shipscan/src/DESIGN.md`
- Inter + JetBrains Mono fonts (Google Fonts)
- Component stubs: `Eyebrow`, `MonoCode`, `Panel`, `HairlineDivider`
- Pages:
  - `/` — home (visibility-led hero, differentiator, pillars, recovery as safety-net side benefit)
  - `/pricing` — three tiers (£99 / £349 / Custom) + FAQ
  - `/standards/uk-exception-codes` — v1.0.0 spec page (15 seeded codes from the platform taxonomy)
  - `/index` — UK Carrier Performance Index landing placeholder (Q3 2026 publication target)
- `astro.config.mjs` with `@astrojs/cloudflare` adapter

**What's NOT here yet** (Ralph will fill in via the sprint 2a PRD):
- `/shipments`, `/loading`, `/recovery`, `/performance` deep-dive pages
- Receiving endpoint `/api/internal/publish-spec` (HMAC-signed POST from admin app's "Publish to spec" action)
- Real product screenshots / hero visual
- Email signup wired to a transactional provider
- Status page link target (`status.shipscan.io`)

**What's NOT real yet** (do not ship until):
- Customer logos: currently empty — Rebo only at launch
- Testimonials: empty — get one real Rebo quote pre-launch
- Stats: no fabricated "14 tenants · 4,732 containers/day" numbers in any copy

## Framing — locked

The marketing direction was decided in `/office-hours` + `/plan-ceo-review` on 2026-05-18 and reinforced when the user reviewed the Claude Design v2 bundle:

- **Hero:** "See every parcel. ERP to carrier handoff." — visibility-led, not doom-led.
- **Brand framing in copy:** "Carrier accountability platform" — yes, but in marketing copy only; never the tenant app's nav hero.
- **Differentiator:** "The extra scan that closes the visibility gap."
- **Recovery:** explicitly framed as a safety-net side benefit ("when something does go wrong, the evidence is already attached"). NEVER the headline.
- **Avoid:** "The carrier lost it. Get your money back." — too aggressive, not the right product positioning.

The full reasoning lives in:
- `~/.gstack/projects/shipscan/liam-main-design-20260518-104431.md` (design doc)
- `~/.gstack/projects/shipscan/ceo-plans/2026-05-18-carrier-accountability.md` (CEO plan iter 2 post outside-voice)

## Local dev

```bash
pnpm install   # or npm install
pnpm dev       # Astro dev server, http://localhost:4321
pnpm build     # static build to dist/
pnpm preview   # preview the built site
```

## Design tokens

Ported verbatim from the monorepo (`~/lab/ventures/shipscan/src/DESIGN.md` + `packages/web/src/app/globals.css`):

- Type: Inter (UI/body), JetBrains Mono (codes — manifest IDs, scan codes, container codes)
- Radii: 8px default, 12px cards
- Lines: hairline 0.5px borders (no shadows)
- Accent: `oklch(0.55 0.10 195)` — calm teal
- Ink ramp: `#0a0a0a` → `#404040` → `#737373` → `#a3a3a3`
- No `hsl()` wrappers — values are full color strings consumed via `var(--…)` directly

If the monorepo tokens change, update `src/styles/globals.css` to match. There's no automated sync yet.

## Deployment

Cloudflare Pages, target domain `shipscan.io`. The `@astrojs/cloudflare` adapter is configured for `mode: 'directory'` so build output (`dist/`) can be deployed via `wrangler pages deploy dist`.

Domain wiring + Cloudflare Pages project creation is a manual step pending repo push + DNS access.

## Related

- Main monorepo: [shipscan](https://github.com/itsliamjones/shipscan) (private)
- Branch with current sprint work: `ai/sprint-2a-carrier-accountability`
- Sprint PRD: `~/lab/ventures/shipscan/src/scripts/prd.json`
