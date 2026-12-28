# Hairstyle Magic

[![CI](https://github.com/sunpochin/hairstyle-magic/actions/workflows/ci.yml/badge.svg)](https://github.com/sunpochin/hairstyle-magic/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](./CONTRIBUTING.md)
[![Good First Issues](https://img.shields.io/github/issues/sunpochin/hairstyle-magic/good%20first%20issue?label=good%20first%20issues&color=7057ff)](https://github.com/sunpochin/hairstyle-magic/issues?q=is%3Aopen+label%3A%22good+first+issue%22)

**Honest, privacy-first AI men's hairstyle preview and barber handoff card (v1 focuses on men's haircuts) — zero face-swapping tricks, zero permanent photo storage, runs on Cloudflare's free edge tier.**

**[Live Demo on Cloudflare Workers →](https://hairstyle-magic.sunpochin.workers.dev)** · [English](./README.md) · [繁體中文](./README.zh-TW.md)

> **Scope note:** v1 is intentionally focused on **men's cuts** (8 curated starter presets tailored for real barber handoffs, including East Asian textures & side down-perm advice). Women's and unisex catalogs are on the [roadmap](./ROADMAP.md) and open for community PRs!
>
> **Clean-room originality:** 100% of the code and catalog data in this repository is written originally under MIT — no files or image libraries are copied from external projects.

---

## Why Hairstyle Magic Exists

Most AI hairstyle apps fail the moment you actually sit in the barber chair:

1. **The "Fake Handsome" Trap** — models quietly slim your jawline, smooth your skin, and fix the lighting, making you love a preview of someone who is not you.
2. **Reality Blindness** — apps ignore hair texture, density, natural curl, stubborn puffy sides, and how many minutes you will actually spend styling every morning.
3. **The Salon Gap** — barbers look at an overly polished AI image and say, *"That requires a curling iron, wax, and studio light — your hair won't sit like that."*

Hairstyle Magic tackles all three:

- **Identity-locked prompts & verification hooks** — only the hair changes.
- **Constraint-first ranking ("Listens First")** — filters cuts by face shape, texture, density, curl pattern, and daily styling patience (`0`, `3`, or `10` min) *before* spending a cent on image generation.
- **Three reality states** — compare *air-dried (0 min)*, *everyday (3 min)*, and *styled (10 min)* previews.
- **Copy-ready Barber / Salon Card** — translates your chosen cut into millimeter taper guides, perm advice, products, and trim cadence you can send straight over chat.
- **Pluggable AI providers** — ships with a zero-cost `MockHairProvider` and a ready-to-use `GeminiHairProvider`, behind a clean `HairProvider` interface built for community engines (`HairFastGAN`, `Stable-Hair`, `FLUX Kontext`, ComfyUI, and more).

---

## Quick Start (60 Seconds, Zero API Keys)

No GPU, no Cloudflare account, and no paid API key required to run locally or submit PRs.

```bash
git clone https://github.com/sunpochin/hairstyle-magic.git
cd hairstyle-magic
npm install
npm run dev
```

Open `http://localhost:5173`. You will have:

- Full bilingual UI (`EN` / `繁體中文`)
- Client-side photo compression on Canvas (plus a built-in sample silhouette)
- Instant deterministic Top 3 recommendations with "Why this fits" & "Watch out for" notes
- Accessible Before / After comparison slider (keyboard, touch, and mouse)
- Barber / Salon Handoff Card modal with one-click copy

To run the frontend **and** the local Cloudflare Worker API side by side:

```bash
cp .dev.vars.example .dev.vars
npm run dev:full
```

Run the full quality gate before opening a PR:

```bash
npm run check   # typecheck + eslint + vitest + vite build
```

---

## Architecture at a Glance

```mermaid
flowchart LR
    U["Browser / Mobile PWA\n(React + Vite + Tailwind)"] -->|"Local resize & future MediaPipe"| W["Cloudflare Worker\n(Hono API + Static Assets)"]
    W --> D1["Cloudflare D1\n(Per-IP quota & cache)"]
    W --> R2["Cloudflare R2\n(24h lifecycle auto-delete)"]
    W --> P["HairProvider Interface"]
    P --> M["MockHairProvider\n(Default, $0)"]
    P --> G["GeminiHairProvider\n(@google/genai)"]
    P --> C["Community Providers\n(HairFastGAN / FLUX / Stable-Hair)"]
```

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the edge CPU trade-offs, cost-funnel math, and privacy lifecycle design.

---

## Enabling Real AI Generation (Google AI / Gemini)

1. Get an API key from [Google AI Studio](https://aistudio.google.com/) (note: image generation requires a Paid Tier billing account; Paid Tier requests are not used for model training).
2. Add your key locally in `.dev.vars` (never commit this file!):

   ```dotenv
   HAIR_PROVIDER=gemini
   GEMINI_API_KEY=your_key_here
   ```

3. For Cloudflare production deploys:

   ```bash
   npx wrangler secret put GEMINI_API_KEY
   # Set HAIR_PROVIDER = "gemini" in wrangler.toml, then:
   npm run deploy
   ```

4. **Budget protection tip**: Set a hard quota and billing alert in Google Cloud Console, enable Cloudflare Turnstile, and bind a D1 database (`migrations/0001_init.sql`) to enforce `DAILY_FREE_PREVIEWS`.

---

## Ways to Contribute (Pick Your Track!)

We actively welcome contributors of every level — you do **not** need an API key to contribute!

| Track | Difficulty | Example Contributions |
|---|---|---|
| **Hairstyle Catalog** | `good first issue` | Add women's, curly/coily, or regional men's cuts in [`shared/hairstyles.ts`](./shared/hairstyles.ts) — or simply submit a style spec via our [New Hairstyle issue form](./.github/ISSUE_TEMPLATE/new_hairstyle.yml)! |
| **Browser Vision (MediaPipe)** | `good first issue` | Auto-detect face shape & pose guidance with `@mediapipe/tasks-vision`, or add zero-cost live hair-color tinting via `ImageSegmenter`. |
| **AI Providers** | `help wanted` | Implement `HairProvider` for [`HairFastGAN`](https://github.com/AIRI-Institute/HairFastGAN), [`Stable-Hair`](https://github.com/Xiaojiu-z/Stable-Hair), FLUX Kontext, or local ComfyUI. |
| **Anti-Cheat Identity Check** | `help wanted` | Compare Before/After facial landmark geometry in the browser to flag generated previews that subtly alter the face. |
| **Localization (`i18n`)** | `good first issue` | Add Japanese (`ja`), Korean (`ko`), Spanish (`es`), or other locales. |
| **Edge Security & Sharing** | `help wanted` | Wire Cloudflare Turnstile verification, D1 preview caching, and 24-hour shareable friend-vote links. |

Read [CONTRIBUTING.md](./CONTRIBUTING.md) and browse [open `good first issue` tickets](https://github.com/sunpochin/hairstyle-magic/issues?q=is%3Aopen+label%3A%22good+first+issue%22) to get started!

---

## Project Layout

```text
hairstyle-magic/
├── shared/        # Single source of truth: types, hairstyle catalog, recommender, i18n
├── src/           # React + Vite + Tailwind PWA (client-side compression, accessible UI)
├── worker/        # Cloudflare Worker (Hono API) + pluggable HairProvider implementations
├── migrations/    # Cloudflare D1 SQLite schema for quota guardrails and cache
├── tests/         # Vitest unit and Worker API tests
└── .github/       # CI workflow, PR template, and structured Issue forms
```

---

## Acknowledgements & Ecosystem

This project builds on and draws inspiration from great open-source work:

- [`SacitDev/huecut`](https://github.com/SacitDev/huecut) (MIT) — privacy-first, constraint-aware hair recommendation philosophy.
- [`AIRI-Institute/HairFastGAN`](https://github.com/AIRI-Institute/HairFastGAN) (MIT) — fast encoder-based shape/color hair transfer.
- [`Xiaojiu-z/Stable-Hair`](https://github.com/Xiaojiu-z/Stable-Hair) (Apache-2.0) — diffusion-based real-world hair transfer.
- [Google MediaPipe Vision](https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker) (Apache-2.0) — on-device face landmarks and multiclass hair segmentation.

---

## License

[MIT](./LICENSE) © 2026 Sun Pochin
