# YojanaSetu: AI Scheme Finder

Find Indian government scholarships and check whether you can apply. Verified schemes are copied from official
sources with a source link and date; code decides eligibility, and the AI only explains or translates verified
text into 12 Indian languages. Anything the AI found on its own is labelled "Not verified".

- Adding a verified scheme: [`docs/DATA_GUIDE.md`](docs/DATA_GUIDE.md)
- Deploying: [`docs/DEPLOY.md`](docs/DEPLOY.md)
- Manual test list: [`docs/MANUAL_TESTING.md`](docs/MANUAL_TESTING.md)
- Changes: [`CHANGELOG.md`](CHANGELOG.md)

## Stack
React 19 + Vite + Tailwind CSS v4 on the frontend. Vercel serverless functions in `/api` call Google Gemini (with Google Search grounding). Upstash Redis is optional and adds rate limiting and caching.

```
api/        Vercel functions (thin handlers): search.ts, eligibility.ts, explain.ts
server/     Server-only logic: Gemini client, prompts, request pipeline, fact check, sanitizing, Redis
shared/     Zod schemas, the eligibility matcher, the scheme record schema and generated verified data
src/        React app (views, components, hooks); design tokens in src/index.css
data/       Verified scheme records (schemes/) and the official text they were checked against (sources/)
scripts/    Data build, data check and the review helper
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
| `npm run build` | Checks scheme data, then builds to `dist/` |
| `npm test` | Unit, API and UI tests (Vitest + Testing Library) |
| `npm run lint` | ESLint (zero warnings) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run format` / `format:check` | Prettier |
| `npm run data:build` | Validate records and regenerate `shared/schemes.generated.ts` |
| `npm run review:scheme <id>` | Show a record next to its source text before approving it |

A pre-commit hook runs ESLint and Prettier on staged files, and GitHub Actions runs every check above plus a
key-leak check and a production dependency audit on each push.

## Environment variables

All of them are **server-only**: the `/api` functions read them through `process.env`. Never add a `VITE_` prefix, because that puts the value in the browser bundle.

| Variable | Required | Description |
|---|---|---|
| `GEMINI_API_KEY` | ✅ | Google AI Studio API key |
| `GEMINI_MODEL` | | Defaults to `gemini-3-flash-preview` |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | | Enables per-IP rate limiting (10 searches and 20 eligibility checks per minute) and a 24h response cache. If unset, both are skipped. `KV_REST_API_URL` and `KV_REST_API_TOKEN` from the Vercel Upstash integration also work. |

## Deploy to Vercel

The full pre-launch checklist (report-error link, rate limiting, budget alerts, smoke test) is in
[`docs/DEPLOY.md`](docs/DEPLOY.md).

1. Push the repo to GitHub, then in Vercel choose **Add New → Project** and import it. The framework preset is detected as **Vite**.
2. Under **Settings → Environment Variables**, add `GEMINI_API_KEY` (Production and Preview). You can also add `GEMINI_MODEL`.
3. *(Recommended)* Under **Storage / Marketplace → Upstash Redis**, create a free database and connect it to the project. This sets the Redis variables automatically.
4. Deploy. To smoke-test, open the site, run a search and open a scheme.
5. *(Recommended)* Set a usage quota on the API key in Google AI Studio or Cloud as a cost backstop.

`vercel.json` sets `maxDuration: 60` seconds for the API functions, because grounded Gemini calls can be slow. That's within every plan's limit: Hobby allows up to 300s and Pro up to 800s. It also rewrites non-`/api` paths to `index.html` for client-side routing.
