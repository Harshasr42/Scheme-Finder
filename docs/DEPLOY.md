# Deploying to Vercel: checklist

Nothing here has been run yet. Deployment waits for the owner's go-ahead.

## Before the first deploy

- [ ] **CI is green** on the branch being deployed (lint, format, typecheck, tests, data check, build,
      key-leak check, production audit).
- [ ] **`REPORT_ERROR_URL`** in `src/config.ts` is set to a real contact email (`mailto:`) or GitHub issues
      URL. Until then the "Report an error" button says reporting isn't set up.
- [ ] **At least one approved verified record**, or accept that every search falls back to AI results marked
      "Not verified".
- [ ] **Live translation tested** with a real key: `vercel dev --listen 3001`, open a verified scheme, switch
      to Hindi and Kannada.

## Vercel project

- [ ] Import the GitHub repo (**Add New → Project**). The framework preset is detected as Vite; `vercel.json`
      sets the SPA rewrite and `maxDuration: 60` for `api/*.ts`.
- [ ] **Environment variables** (Settings → Environment Variables), for Production and Preview. All are
      server-only; never add a `VITE_` prefix.

  | Variable | Required | Notes |
  |---|---|---|
  | `GEMINI_API_KEY` | yes | Google AI Studio key |
  | `GEMINI_MODEL` | no | Defaults to `gemini-3-flash-preview` |
  | `GEMINI_GROUNDING` | no | `off` skips Google Search grounding (for keys without grounding quota) |
  | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | recommended | Or `KV_REST_API_URL` / `KV_REST_API_TOKEN` from the Marketplace integration |

## Cost and abuse limits

- [ ] **Upstash Redis** (Storage / Marketplace → Upstash, free tier) connected. Without it there is no
      rate limiting (10 searches and 20 eligibility or explain calls per minute per IP) and no 24-hour
      response cache.
- [ ] **Budget alert** on the Google Cloud project that owns the Gemini key, plus a quota cap on the key.
- [ ] **Grounding billing** decided: Google Search grounding may need billing enabled. Without it, set
      `GEMINI_GROUNDING=off` or rely on the automatic ungrounded retry (results are then labelled as
      possibly out of date).

## After deploying

- [ ] Home page loads in light and dark; no console errors.
- [ ] A search returns results; AI results show "Not verified".
- [ ] A scheme page loads; eligibility shows; "Report an error" opens the configured target.
- [ ] `view-source` and the JS bundle contain no API key (CI checks `dist/`, but confirm on the live site).
- [ ] Vercel function logs show no `CONFIG_ERROR`.
