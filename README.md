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
- `astro.config.mjs` with `output: 'static'` (no Cloudflare adapter — dynamic behaviour lives in `functions/` as Cloudflare Pages Functions)

**What's NOT here yet** (Ralph will fill in via the sprint 2a PRD):
- Real product screenshots / hero visual
- Email signup wired to a transactional provider
- Status page link target (`status.shipscan.io`)

**Open spec endpoints (story 2a.19):**
- `/standards/uk-exception-codes` — human-readable spec page (searchable, filterable, with changelog)
- `/standards/uk-exception-codes/v1.json` — public JSON schema, served from KV (`SPEC_KV`) with seed fallback. ETag-cached, CORS-open, `Cache-Control: public, max-age=300`. Receivers POST signed publishes to `/api/internal/publish-spec` (HMAC-SHA256 via `SHIPSCAN_MARKETING_PUBLISH_SECRET`).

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

Cloudflare Pages, target domain `shipscan.io`. `output: 'static'` builds to `dist/` and Pages Functions in `functions/` are served natively by CF Pages — no Astro adapter needed.

Required Cloudflare Pages bindings (Settings → Environment variables / KV):
- `SHIPSCAN_MARKETING_PUBLISH_SECRET` — 32-byte hex shared secret for HMAC-signed publishes from the admin app.
- `SHIPSCAN_MARKETING_DEPLOY_HOOK_URL` — optional CF Pages deploy hook so the static site rebuilds after each publish.
- `SPEC_KV` — KV namespace binding; the publish receiver persists the latest published spec here and the `v1.json` function reads it back.

Deploy via `wrangler pages deploy dist` once the project is wired in Cloudflare. Domain wiring is a manual step pending repo push + DNS access.

## Related

- Main monorepo: [shipscan](https://github.com/itsliamjones/shipscan) (private)
- Branch with current sprint work: `ai/sprint-2a-carrier-accountability`
- Sprint PRD: `~/lab/ventures/shipscan/src/scripts/prd.json`
