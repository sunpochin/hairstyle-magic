# Security & Privacy Policy

Because **Hairstyle Magic** deals with portrait photos, privacy and security are core product features — not afterthoughts.

## Reporting a Vulnerability

Please **do not** open a public GitHub Issue for security vulnerabilities.

Instead, report privately via **GitHub Security Advisories** (`Security` tab → `Report a vulnerability` on this repository). You can expect an initial acknowledgment within 72 hours.

## Architectural Security Commitments

1. **Zero Secret Leakage**
   - API keys (`GEMINI_API_KEY`, `TURNSTILE_SECRET_KEY`, etc.) live exclusively in Cloudflare Worker secrets or gitignored `.dev.vars` files.
   - Frontend code under `src/` never calls paid third-party AI APIs directly.
2. **Short-Lived Photo Privacy**
   - Uploaded portraits are resized in the browser before transmission.
   - Production R2 buckets should enforce a **24-hour Object Lifecycle Rule** for automatic deletion.
   - Raw portrait bytes are never stored in D1 SQLite or logged to console.
3. **Abuse & Budget Protection**
   - Public deployments should enable Cloudflare Turnstile and bind D1 (`migrations/0001_init.sql`) to enforce `DAILY_FREE_PREVIEWS`.
   - Third-party AI calls should use Paid Tier API accounts that guarantee user data is not used for model training.
4. **Supported Versions**
   - Security fixes are applied to the latest `main` branch.
