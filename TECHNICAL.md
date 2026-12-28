# Technical Decisions

Summary of core architectural choices and rejected alternatives for maintainers and contributors. See [ARCHITECTURE.md](./ARCHITECTURE.md) for the system diagram and cost funnel.

- **Stack**: Vite + React + TypeScript + Tailwind CSS + Hono on Cloudflare Workers.
  - *Why*: Fast builds, tiny edge bundle, native static asset serving via Wrangler, zero OpenNext adapter overhead.
  - *Rejected*: Next.js + OpenNext (unnecessary SSR overhead for a camera/Canvas SPA).
- **Zero-Key Default Provider (`mock`)**:
  - *Why*: External contributors and CI can run `npm run dev` and `npm run check` with zero credentials or API spend.
  - *Rejected*: Requiring Gemini or Cloudflare accounts for local setup.
- **No `as` Type Assertions**:
  - *Why*: Enforced via `@typescript-eslint/consistent-type-assertions` (`assertionStyle: "never"`) so boundary validation at `/api/*` uses real runtime type guards.
- **Client-Side Photo Compression**:
  - *Why*: Keeps Worker CPU time well below the 10 ms free-tier ceiling and reduces upload latency.
- **Lazy Browser-Only MediaPipe `FaceLandmarker` & `ImageSegmenter`**:
  - *Why*: `@mediapipe/tasks-vision` is loaded dynamically via `import()` only on opt-in click or after real AI preview generation, keeping initial bundle size tiny and keeping face geometry ratios (`src/lib/faceGeometry.ts`), anti-cheat landmark drift checks (`src/lib/identityCheck.ts`), and pixel tint blending (`src/lib/hairTint.ts`) pure for fast Node unit tests. Zero biometric vectors are ever transmitted to the Worker. Mask results (`ImageSegmenterResult.close()`) are freed immediately after copying the `Float32Array` mask.
- **D1 Over KV for Rate Limits & Deduplication Cache**:
  - *Why*: D1 free tier allows 100k writes/day vs. KV free tier's 1k writes/day. `worker/security.ts` stores only SHA-256 preview cache metadata and `SalonCard` JSON in D1 (`preview_cache`) while storing generated preview image payloads in R2 (`TEMP_PHOTOS`), keeping raw/generated images out of D1.
- **Zero-Key Turnstile Verification (`worker/security.ts`)**:
  - *Why*: When `TURNSTILE_SECRET_KEY` is bound, `/api/preview` verifies tokens against Cloudflare `siteverify` before touching quota or paid providers; when unset, local mock development and CI run with zero keys.
- **Reference Photo Upload Mode (`custom-reference`)**:
  - *Why*: Users can switch between catalog presets and a compressed reference haircut photo (`referencePhotoDataUrl`). `GeminiHairProvider` sends both images with explicit role separation (Image 1 = identity lock, Image 2 = haircut silhouette transfer) while `buildPreviewCacheKey` includes `referencePhotoDataUrl` so cached previews never collide.
- **Accessible Native Controls**:
  - *Why*: Before/After comparison uses a native `<input type="range">` overlay and the salon card uses native `<dialog>` for keyboard, touch, and screen-reader support out of the box.
- **Mock-Mode Quota & Cache Bypass (`worker/index.ts`)**:
  - *Why*: In `mock` mode (`provider.isMock === true`), `/api/preview` skips both D1 per-IP daily limits (`DAILY_FREE_PREVIEWS`) and D1/R2 preview cache reads/writes so visitors on the live Cloudflare demo (`https://hairstyle-magic.sunpochin.workers.dev`) can freely explore all haircuts and styling states at `$0` without hitting a `429` block or causing unauthenticated D1/R2 write amplification. Non-mock providers continue to enforce D1 daily quotas and full D1+R2 deduplication caching.
- **On-Page Contributor Showcase (`shared/contribute.ts` & `src/components/ContributeSection.tsx`)**:
  - *Why*: Keeping an explicit bilingual "What works live vs. Open PR tracks" section (`#contribute`) directly on the product page helps first-time visitors trying the Cloudflare demo immediately discover actionable `good first issue` / `help wanted` tasks without digging through docs.
- **Cloudflare Edge Deployment (`wrangler.toml`)**:
  - *Why*: Binds D1 (`hairstyle-magic`, migrated via `migrations/0001_init.sql`) and R2 (`hairstyle-magic-temp` with 24h lifecycle rule `expire-24h`) directly so production edge health, cache deduplication, and zero-retention expiration operate out of the box.
