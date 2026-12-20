# YojanaSetu · Scheme Finder

A multilingual prototype for discovering Indian government welfare schemes and exploring possible eligibility in plain language. The app uses search-grounded Gemini calls; it does not make official eligibility decisions. Confirm current requirements and deadlines on the linked government source before applying.

**Start here:** Search for a scheme, open a result, and compare its eligibility summary with the original source. Use the [local instructions](#local-development) for the full app; the Vite-only command runs the interface without the API.

## Stack
React 19 + Vite + Tailwind CSS v4 on the frontend. Vercel serverless functions in `/api` call Google Gemini (with Google Search grounding). Upstash Redis is optional and adds rate limiting and caching.

```
api/        Vercel functions (thin handlers): search.ts, eligibility.ts
server/     Server-only logic: Gemini client, prompts, validation pipeline, sanitizing, Redis
shared/     Zod schemas, types and option lists used by both client and server
src/        React app
```

## Local development

**Prerequisites:** Node.js 20+.

```bash
npm install
cp .env.example .env      # then set GEMINI_API_KEY in .env
npm start                 # frontend + /api together on http://localhost:3000
```

`npm start` runs `vercel dev --local`. It needs no Vercel account or login, and it reads secrets from `.env`. Vercel doesn't allow `vercel dev` in the `dev` script, so `npm run dev` runs **Vite only** (frontend, no API).

| Script | What it does |
|---|---|
| `npm start` | Full stack locally (Vite + `/api` functions) |
| `npm run dev` | Frontend only |
| `npm run build` | Production build to `dist/` |
| `npm run lint` | Type-check (`tsc --noEmit`) |

## Environment variables

All of them are **server-only**: the `/api` functions read them through `process.env`. Never add a `VITE_` prefix, because that puts the value in the browser bundle.

| Variable | Required | Description |
|---|---|---|
| `GEMINI_API_KEY` | ✅ | Google AI Studio API key |
| `GEMINI_MODEL` | | Defaults to `gemini-3-flash-preview` |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | | Enables per-IP rate limiting (10 searches and 20 eligibility checks per minute) and a 24h response cache. If unset, both are skipped. `KV_REST_API_URL` and `KV_REST_API_TOKEN` from the Vercel Upstash integration also work. |

## Deploy to Vercel

1. Push the repo to GitHub, then in Vercel choose **Add New → Project** and import it. The framework preset is detected as **Vite**.
2. Under **Settings → Environment Variables**, add `GEMINI_API_KEY` (Production and Preview). You can also add `GEMINI_MODEL`.
3. *(Recommended)* Under **Storage / Marketplace → Upstash Redis**, create a free database and connect it to the project. This sets the Redis variables automatically.
4. Deploy. To smoke-test, open the site, run a search and open a scheme.
5. *(Recommended)* Set a usage quota on the API key in Google AI Studio or Cloud as a cost backstop.

`vercel.json` sets `maxDuration: 60` seconds for the API functions, because grounded Gemini calls can be slow. That's within every plan's limit: Hobby allows up to 300s and Pro up to 800s. It also rewrites non-`/api` paths to `index.html` for client-side routing.
