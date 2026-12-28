# Architecture

This document explains how **Hairstyle Magic** splits work across the browser, Cloudflare's edge runtime, and pluggable AI providers to stay fast, honest, private, and nearly free to host.

## Core Design Principles

1. **Browser First for Heavy Vision**
   - Cloudflare Workers Free enforces a **10 ms CPU budget** and **128 MB memory limit** per invocation (network wait time for `fetch()` does not count against CPU).
   - Therefore, photo resizing, cropping, MediaPipe face landmarking, hair segmentation, and Before/After identity drift checks run **on the user's device**, never in the Worker.

2. **Edge as Secure Proxy & Guardrail**
   - The Cloudflare Worker (Hono) handles request validation, secret injection (`GEMINI_API_KEY`), Turnstile verification, D1 daily rate limiting, cache lookup, and serving static Vite assets.
   - **Why D1 instead of KV for rate limiting?** Workers Free KV caps writes at 1,000/day, whereas D1 allows 100,000 writes/day on the free tier.

3. **Zero-Retention Storage (R2)**
   - Temporary portraits/results (when persisted for shareable vote links or cache) belong in Cloudflare R2 with a **24-hour Object Lifecycle Rule**. R2 charges zero egress fees.

4. **Four-Tier AI Cost Funnel**

| Tier | Where It Runs | Purpose | Approx. Unit Cost |
|---|---|---|---|
| Tier 0 | Browser (Canvas + MediaPipe) | Framing, face ratio, live hair tint, resize | `$0` |
| Tier 1 | Shared TS rules / `gemini-2.5-flash` | Constraint-first ranking + salon card copy | `$0` – `< $0.002` |
| Tier 2 | `gemini-3.1-flash-image` (`0.5K`) | Fast draft try-on preview | `~$0.045` |
| Tier 3 | `gemini-3.1-flash-image` (`1K`) | High-res final cut + natural/styled comparison | `~$0.067` |

5. **Pluggable `HairProvider` Boundary**
   - The Worker depends only on `worker/providers/types.ts`.
   - Defaulting to `mock` guarantees forks, local development, and CI never incur accidental charges.

## Rejected Alternatives

- **Next.js + OpenNext on Cloudflare**: Higher adapter complexity and bundle overhead for what is primarily an interactive camera/Canvas PWA. Vite + React + Hono deploys cleanly in seconds.
- **Self-hosted GPU from day one**: Running `HairFastGAN` or `Stable-Hair` adds GPU ops and cold-start latency before validating user demand. Keeping them as Phase 2 `HairProvider` plugins preserves optionality.
- **Cloudflare Workers AI for hair editing**: Great for explicit mask inpainting, but prompt-driven identity preservation currently lags dedicated multimodal editing models such as Gemini Flash Image or FLUX Kontext.
- **InsightFace pretrained weights**: Avoided due to non-commercial licensing constraints on several pretrained models; client-side MediaPipe Face Landmarker geometry checks stay Apache-2.0 clean.
