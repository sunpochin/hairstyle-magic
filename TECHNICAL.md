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
- **D1 Over KV for Rate Limits**:
  - *Why*: D1 free tier allows 100k writes/day vs. KV free tier's 1k writes/day.
- **Accessible Native Controls**:
  - *Why*: Before/After comparison uses a native `<input type="range">` overlay and the salon card uses native `<dialog>` for keyboard, touch, and screen-reader support out of the box.
