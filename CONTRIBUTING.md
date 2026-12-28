# Contributing to Hairstyle Magic

Thank you for checking out **Hairstyle Magic**! We want this to be one of the friendliest, lowest-friction open-source AI web projects to contribute to.

You do **not** need a GPU, a Cloudflare account, or a paid API key to run the app, write tests, or ship a great PR.

---

## Table of Contents

1. [Code of Conduct](#code-of-conduct)
2. [Local Development Setup](#local-development-setup)
3. [How to Contribute a New Hairstyle](#how-to-contribute-a-new-hairstyle)
4. [How to Add a New AI Provider](#how-to-add-a-new-ai-provider)
5. [How to Add a New Language (i18n)](#how-to-add-a-new-language-i18n)
6. [TypeScript & Coding Standards](#typescript--coding-standards)
7. [Pull Request Checklist](#pull-request-checklist)
8. [AI-Assisted Contributions](#ai-assisted-contributions)

---

## Code of Conduct

Please read and follow our [Code of Conduct](./CODE_OF_CONDUCT.md). Be kind, constructive, and practical.

---

## Local Development Setup

Requirements: **Node.js >= 20** and `npm`.

```bash
# 1. Fork the repo on GitHub, then clone your fork
git clone https://github.com/<your-username>/hairstyle-magic.git
cd hairstyle-magic

# 2. Install dependencies
npm install

# 3. Run the frontend immediately (uses zero-cost mock fallback)
npm run dev
```

To test the Cloudflare Worker API routes locally as well:

```bash
cp .dev.vars.example .dev.vars
npm run dev:full
```

- Frontend: `http://localhost:5173`
- Worker API: `http://127.0.0.1:8787` (proxied automatically under `/api/*`)

Always run the full verification suite before pushing:

```bash
npm run check
```

This runs `typecheck`, `lint`, `test` (Vitest), and `build` (Vite).

---

## How to Contribute a New Hairstyle

Adding a hairstyle takes less than 5 minutes — no React or Worker changes needed!

1. Open [`shared/hairstyles.ts`](./shared/hairstyles.ts).
2. Append a new `HairstyleSpec` object with:
   - A unique kebab-case `id` (e.g., `textured-french-crop`).
   - Accurate `category` (`'mens' | 'womens' | 'unisex'`) and `tier` (`'safe' | 'balanced' | 'bold'`).
   - Realistic `bestFaceShapes`, `avoidFaceShapes`, `bestTextures`, `bestDensities`, `bestCurls`, and `minDailyMinutes` (`0 | 3 | 10`).
   - A clear `promptTemplate` describing **only the hair** (do not request facial or lighting edits).
   - Practical `salon` instructions a real barber/stylist can execute (millimeter taper specs, perm advice, products, trim cadence).
   - Honest `sideVolumeWarning` when applicable.
3. Run `npm run check` — `tests/hairstyles.test.ts` automatically checks uniqueness and completeness.
4. Prefer not to code? Submit the cut using our [New Hairstyle issue form](./.github/ISSUE_TEMPLATE/new_hairstyle.yml)!

---

## How to Add a New AI Provider

All generation backends implement the `HairProvider` interface in [`worker/providers/types.ts`](./worker/providers/types.ts):

```ts
export interface HairProvider {
  readonly name: string;
  readonly isMock: boolean;
  generatePreview(input: ProviderPreviewInput): Promise<ProviderPreviewOutput>;
}
```

Steps:

1. Create `worker/providers/<provider-name>.ts`.
2. Respect Cloudflare Workers constraints: avoid Node-only native binary addons (like `sharp`), and use standard Web `fetch` APIs where possible.
3. Keep all secrets in `WorkerEnv` bindings (`worker/providers/registry.ts`). Never hardcode keys or expose them to `src/`.
4. Register your provider in `resolveHairProvider()` inside [`worker/providers/registry.ts`](./worker/providers/registry.ts).
5. Add unit tests using mocked `fetch` responses — CI never calls live paid APIs.
6. Document required environment variables in `.dev.vars.example` and `README.md`.

Great candidates for community providers: `HairFastGAN`, `Stable-Hair`, `FLUX.1 Kontext` (via `fal.ai` / Replicate), OpenAI GPT Image, or a self-hosted ComfyUI bridge.

---

## How to Add a New Language (i18n)

1. Extend `Locale` and `LocalizedText` in [`shared/types.ts`](./shared/types.ts).
2. Add translations in [`shared/i18n.ts`](./shared/i18n.ts) and [`shared/hairstyles.ts`](./shared/hairstyles.ts).
3. Update `isLocale` in [`worker/index.ts`](./worker/index.ts) and the language switcher in [`src/App.tsx`](./src/App.tsx).
4. Run `npm run check` — TypeScript's strict mode will highlight every missing key automatically!

---

## TypeScript & Coding Standards

- **Strict TypeScript** (`strict: true`, `noUncheckedIndexedAccess: true`).
- **No unsafe type assertions (`as`)** — ESLint enforces `@typescript-eslint/consistent-type-assertions` (`assertionStyle: "never"`). Use type guards and discriminated unions instead.
- **Native, accessible HTML first** — prefer `<input type="range">`, `<dialog>`, `<label htmlFor>`, and visible `:focus-visible` states over div-based custom widgets.
- **Privacy by default** — never persist raw user photos in D1, logs, or analytics. Keep heavy image decoding/resizing in the browser Canvas.

---

## Pull Request Checklist

- [ ] Focused, small diff addressing a single issue or feature.
- [ ] `npm run check` passes locally with zero errors.
- [ ] No API keys, `.dev.vars`, or personal photos committed.
- [ ] User-facing UI changes include a screenshot or short screen recording in the PR description.
- [ ] Tests added or updated for new logic or catalog rules.

---

## AI-Assisted Contributions

Using AI coding assistants (such as Claude, GPT, Copilot, or Gemini) is completely fine! Please make sure you:

1. Understand and manually verify the code you submit.
2. Run `npm run check` locally before opening the PR.
3. Briefly mention in the PR description if a significant portion was AI-assisted and how you tested it.
