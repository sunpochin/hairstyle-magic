# Roadmap

Hairstyle Magic evolves in three practical phases. Everything marked **Open** is ready for community PRs!

## Phase 1 — Honest MVP & Zero-Cost Foundation

- [x] Vite + React + TypeScript + Tailwind PWA shell
- [x] Bilingual (`en` / `zh-TW`) UI and starter men's catalog (8 cuts tailored for v1 men's barber handoffs)
- [x] Deterministic constraint-first recommender (`shared/recommender.ts`)
- [x] Cloudflare Worker (Hono) + pluggable `HairProvider` (`mock` + `gemini`)
- [x] D1 migration schema for daily quota & cache guardrails
- [x] CI workflow, Vitest suite, ESLint strict no-`as` rule, and contributor guides
- [ ] **Open**: Integrate `@mediapipe/tasks-vision` `FaceLandmarker` for auto face-shape detection & pose hints
- [ ] **Open**: Integrate `ImageSegmenter` (`selfie_multiclass_256x256.tflite`) for zero-cost live hair color tinting
- [ ] **Open**: Expand catalog with East Asian women's & curly/coily hairstyles

## Phase 2 — Anti-Cheat Verification & Community Providers

- [ ] **Open**: Client-side Before/After landmark similarity check (flag face drift)
- [ ] **Open**: Reference-photo upload mode ("Try this haircut on me")
- [ ] **Open**: Additional `HairProvider` plugins (`HairFastGAN`, `FLUX.1 Kontext`, `Stable-Hair`)
- [ ] **Open**: Cloudflare Turnstile verification + D1 preview cache wiring
- [ ] **Open**: Shareable 24-hour "Help me pick" friend-voting links via R2 + D1

## Phase 3 — Salon Handoff Ecosystem

- [ ] Exportable PNG / printable Salon Card with QR code
- [ ] Additional locales (`ja`, `ko`, `es`)
- [ ] Optional salon consultation mode (intake link sent before the appointment)
