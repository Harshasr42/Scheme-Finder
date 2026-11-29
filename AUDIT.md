# YojanaSetu (Scheme-Finder) audit

Phase 1 audit. Date: 2026-11-29. Branch: `claude-upgrade`. Base: `main` @ a847902. No app code was changed.

## 1. Overview

| | |
|---|---|
| What it is | An AI guide to Indian government welfare schemes. The user fills in a profile, searches for schemes, and gets an eligibility check plus a document checklist. |
| Stack | Vite 6.4, React 19.2, TypeScript 5.8, Tailwind CSS 4.2, `motion`, `lucide-react`, `@google/genai` 1.43 |
| Origin | Exported from Google AI Studio. The README and `.env.example` are still the AI Studio boilerplate. |
| Architecture | Client-only single-page app with no backend. The browser calls Gemini directly. |
| Entry | `index.html` → `src/main.tsx` → `src/App.tsx` |
| Files | `src/App.tsx` (600 lines: every view, the state and the UI), `src/services/geminiService.ts` (2 LLM calls), `src/constants.ts` (states, categories, languages, initial profile) |
| Views | `landing` → `profile` → `dashboard` → `scheme-detail`, switched with `useState`. There is no router. |
| AI | `searchSchemes()` uses Gemini with Google Search grounding and JSON-schema output. `analyzeEligibility()` returns JSON with the eligibility verdict, the reasoning, a simplified explanation in the chosen language, and the document checklist. Model: `gemini-3-flash-preview`. |

## 2. Run results (Node 22.23.5, npm 11.7.0, Windows 11)

| Check | Result |
|---|---|
| `npm install` | ✅ Succeeded: 375 packages, with deprecation warnings (`prebuild-install`, `glob@10`, `node-domexception`). **22 vulnerabilities: 2 critical, 10 high, 8 moderate, 2 low.** |
| `npm run lint` (`tsc --noEmit`) | ✅ 0 errors. This is the only "lint": no ESLint or Prettier is set up. |
| `npm run build` | ✅ Built in 10s. ⚠️ A single JS chunk of **646 kB (172 kB gzip)**, above Vite's 500 kB warning. |
| `npm run dev` | ✅ Boots in about 1.4s. It binds to `0.0.0.0`, so it is reachable from the whole local network. |
| Tests | ❌ None: no test runner or test files. |
| Key-leak check | ❌ A build with `GEMINI_API_KEY=CANARY_KEY_12345` put that string into `dist/assets/index-*.js`. **Confirmed: the key ships to every browser.** |
| Git history secrets scan | ✅ Clean. There are 2 commits (`454ff92`, `a847902`). The only env file ever committed is `.env.example`, which holds placeholders. No `AIza…` keys and no hard-coded `GEMINI_API_KEY=` values. `.gitignore` already excludes `.env*`. |
| Runtime AI calls | ⏸ Not tested, because no API key is set locally. Still to check: whether `googleSearch` grounding and `responseSchema` work together on this model. |

## 3. Findings

### 🔴 High

| # | Area | Finding | Location | Fix |
|---|---|---|---|---|
| H1 | Security | **The Gemini API key is bundled into client JS.** Anyone can open DevTools, copy the key and use up your quota or billing. Confirmed with the canary build above. | `vite.config.ts:11`, `src/services/geminiService.ts:3` | Move the Gemini calls into a server proxy (Express or serverless, depending on where it's deployed). Remove the `define`. |
| H2 | Bug / UX | **API errors are shown as a "Not Eligible" verdict.** The `catch` returns `isEligible:false, confidenceScore:0`, so a network, quota or parse error tells a citizen they don't qualify. Search errors return `[]`, which looks like "No schemes found". There's no retry. | `geminiService.ts:87-97`, `:153-156`; UI `App.tsx:495-540`, `:388-394` | Return a typed `Result` (`{ok:true,data} \| {ok:false,error}`), show an error state with a Retry button, and log server-side. |
| H3 | Bug | **The profile can never reach 100%.** `gender` is in `UserProfile` but no form field sets it, so the "Complete your profile" banner always shows and every analysis gets `gender: ""`. | `constants.ts:16`, `App.tsx:195-284`, `:305` | Add a Gender field. Redefine "complete" (booleans and a 0 income are valid answers). |
| H4 | Security | **Vulnerable dependencies**: 2 critical (`protobufjs` ≤7.6.4, `proxy-addr`), 10 high (`vite` ≤6.4.3, `body-parser`, `path-to-regexp`, `postcss`, `ws`, `nanoid`, `picomatch`, …). All have a non-breaking fix through `npm audit fix`. Several come in only through unused packages (`express`). | `package.json` / lockfile | Remove the unused dependencies, then `npm audit fix`, then bump Vite to 6.4.6 or later. |

### 🟠 Medium

| # | Area | Finding | Location | Fix |
|---|---|---|---|---|
| M1 | Security | **Prompt injection.** The raw search query and LLM-sourced scheme fields are placed directly into the prompts with no delimiting or length limit. | `geminiService.ts:40-55`, `:102` | Validate on the server (zod, max length), delimit user content, and tell the model to treat it as data. |
| M2 | Security | **LLM-generated URLs are rendered as links.** `officialLink` goes into `href` without being checked. React 19 blocks `javascript:`, but a hallucinated or phishing domain still gets through. | `App.tsx:425`, `:561` | Allow only `http(s)` and show the domain. Flag links that aren't on `.gov.in` or `.nic.in`. |
| M3 | Bug | **Race condition.** Open scheme A, go back, open scheme B: A's late response overwrites B's eligibility. Overlapping searches have the same problem. | `App.tsx:50-64` | Ignore stale responses with a request id or AbortController. |
| M4 | Bug | **Switching language doesn't re-run the analysis.** The heading says "(Hindi)" but the text stays in the previous language. | `App.tsx:35`, `:441` | Re-analyze (cached) when the language changes. |
| M5 | Bug / Validation | **Number inputs.** `parseInt("")` gives `NaN`, which breaks the controlled input. Negative or absurd ages and incomes are accepted. | `App.tsx:204`, `:229` | Parse safely, clamp, add min/max and show inline errors. |
| M6 | Performance / cost | **No caching.** Each scheme click is a new LLM call. If a search returns nothing, every visit to the dashboard searches again (`schemes.length === 0`). The `useEffect` has a missing dependency. | `App.tsx:44-48`, `:57-64` | Cache per query+profile and scheme+profile+language. Add an explicit "searched" flag. |
| M7 | Dependencies | **Unused or misplaced dependencies.** `better-sqlite3` (a native build, fragile on Windows and CI), `express`, `dotenv`, `react-markdown`, `tsx` and `autoprefixer` are never imported. `vite` and `@tailwindcss/vite` are runtime dependencies (`vite` is listed twice). The package name is `react-example`. | `package.json` | Remove them, or keep `express` and `dotenv` if the server ends up on Express. Move build tooling to devDependencies. |
| M8 | Accessibility | The logo, the scheme cards and the profile banner are clickable `<div>`s, which a keyboard can't reach. Icon-only buttons (profile, search) have no `aria-label`. The language `<select>` has no label. `outline-none` removes focus rings. The flag toggles don't expose `aria-pressed`. | `App.tsx:73`, `:92-118`, `:306`, `:366`, `:84`, `:268` | Use semantic buttons and links, labels, `focus-visible` styles and ARIA state. |
| M9 | UX | **No routing or persistence.** A refresh loses the profile and the current view. Browser Back leaves the app. Scheme details can't be linked to. | `App.tsx:33-41` | Use a hash router and save the profile to `localStorage`. |
| M10 | Privacy | Sensitive data (income, caste category, disability, BPL status) goes to Google's API without the user being told. | `geminiService.ts:44`, `:103` | Add a short privacy notice. Send only the fields each call needs. |
| M11 | Performance | A 646 kB single bundle. `motion` and every view load up front. | build output | Code-split the views. Check what `motion` costs, or use `motion/react-m` with LazyMotion. |

### 🟡 Low

| # | Area | Finding | Location |
|---|---|---|---|
| L1 | Structure | The profile-completeness calculation is copied 5 times. All views, state and UI are in one 600-line component. `cn()` is defined inline. | `App.tsx:181,187,305,321,326` |
| L2 | Config | The model name is hard-coded twice, and it's a preview model that may be renamed or retired. | `geminiService.ts:67`, `:122` |
| L3 | UX | Footer links are `href="#"` placeholders. The Farmer and PWD toggles use unrelated icons (`AlertCircle`, `HelpCircle`). "Analysis in progress..." shows when the result is simply empty. | `App.tsx:591-594`, `:264-265`, `:450` |
| L4 | UX | `confidenceScore` isn't clamped (the bar can overflow). The document checklist only shows when the user is eligible, even though it would help for "verify" cases too. | `App.tsx:515`, `:543` |
| L5 | DX | The `clean` script uses `rm -rf`, which fails in Windows cmd. The `@/*` alias is unused. A garbled character in the comment at `vite.config.ts:20`. `dev` binds to `0.0.0.0` by default. | `package.json`, `vite.config.ts` |
| L6 | Fonts | Google Fonts load 6 weights in a render-blocking way. | `index.html:8` |
| L7 | IDs | The scheme `id` fallback is `scheme-${index}-${Date.now()}`, so ids change on every search and break `layoutId` animations and any caching. | `geminiService.ts:150` |

### 📄 Missing tests and docs
- No tests at all. The critical paths with no coverage are profile completeness, response parsing, error handling and the search → detail flow.
- No ESLint, Prettier, pre-commit hooks or CI.
- The README is AI Studio boilerplate (with an AI Studio link). There's no architecture doc and no CLAUDE.md.

### 📦 Outdated dependencies (`npm outdated`)
Safe updates within the current major version: `@google/genai` 1.43→1.52, `react`/`react-dom` 19.2.4→19.3.1, `tailwindcss`/`@tailwindcss/vite` 4.2→4.3, `vite` 6.4.1→6.4.6 (security fix), `motion` 12.34→12.43, `tailwind-merge` 3.5→3.7.
Major versions are available but **out of scope** for now: `@google/genai` 3.x, `vite` 8, `typescript` 7, `lucide-react` 1.x, `motion` 14. Each needs its own migration.

## 4. Plan for Phases 2 to 4

> ✅ **Deployment decision:** Vercel serverless functions in `/api`. There is no Express server, and `express`, `@types/express` and `dotenv` will be removed in 2b.

### Phase 2a: Security and error handling (about 5–6h). Stop for review afterwards.
| Task | Findings | Est. |
|---|---|---|
| Thin Vercel handlers `api/search.ts` and `api/eligibility.ts`. The logic lives in shared, testable modules under `server/`: zod schemas, prompt builders (delimited and length-limited user input), the Gemini client, and URL sanitizing. Handlers only parse, call and map to HTTP status. | H1, M1, M2 | 2.5h |
| `GEMINI_API_KEY` is read only server-side through `process.env` (never `VITE_`). The `define()` is removed from `vite.config.ts`. A build-time canary check confirms the key is gone from `dist/`. `GEMINI_MODEL` env var, default `gemini-3-flash-preview`. | H1, L2 | 0.5h |
| `vercel.json`: SPA rewrite (all non-`/api` paths → `/index.html`) and `functions: { "api/*.ts": { maxDuration: 60 } }`. 60s is under the Hobby cap of 300s (Fluid compute default and maximum). Pro allows up to 800s. | — | 0.25h |
| Local dev: one command (`npm run dev` → `vercel dev`, which serves Vite and `/api` together). Documented in the README with a deployment checklist. | — | 0.5h |
| Client: the service layer calls `/api/*` and returns a typed `Result`. The UI shows error states with Retry, with no more fake "Not Eligible". | H2 | 1h |
| Caching and rate limiting: **pending your decision** (Upstash Redis, or a client-side `sessionStorage` cache only). | M6 | 0.5–1h |
| Gender field and corrected completeness logic | H3 | 0.5h |
| `npm audit fix` and the Vite security bump | H4 | 0.25h |
| `.env.example` rewritten (`GEMINI_API_KEY`, `GEMINI_MODEL`, and optional `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`) | L5 | 0.1h |

**Deployment checklist (it also goes in the README):** 1) Import the GitHub repo in Vercel (framework preset: Vite). 2) Under Project → Settings → Environment Variables, add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL` and the Upstash variables). 3) Deploy, then smoke-test `/api/search`. 4) Optional: set a quota cap on the key in Google AI Studio or Cloud as a backstop.

### Phase 2b: Refactor and clean up (about 4–5h)
| Task | Findings | Est. |
|---|---|---|
| Split `App.tsx` into `views/`, `components/` and `hooks/` (`useProfile`, `useSchemes`, `useEligibility`) | L1 | 2h |
| Hash router (deep links, Back button) and profile persistence in `localStorage` | M9 | 1h |
| Ignore stale responses, re-analyze on language change, caching, fix the search effect | M3, M4, M6, L7 | 1h |
| Input validation for age and income | M5 | 0.5h |
| URL sanitizing for official links | M2 | 0.25h |
| Remove unused dependencies, move tooling to dev, safe minor bumps, model from env, rewrite `.env.example`, cross-platform `clean` | M7, L2, L5 | 0.5h |

### Phase 3: UI/UX overhaul (about 1–1.5 days)
- Design tokens (CSS variables in the Tailwind v4 `@theme`) for color, type scale, spacing, radius and shadow. Light and dark mode with a toggle that follows the system setting by default.
- Reusable primitives: `Button`, `Input`, `Select`, `Field`, `Card`, `Badge`, `Toggle`, `Skeleton`, `ErrorState`, `EmptyState`.
- Redesign the landing, profile, dashboard and detail views in a Linear/Vercel/Stripe style, mobile first.
- Accessibility: semantic controls, `focus-visible` rings, labels and ARIA, AA contrast, `prefers-reduced-motion` (M8).
- Perceived speed: code-split views, skeletons, trimmed or self-hosted fonts, privacy notice (M10, M11, L3, L4, L6).

### Phase 4: Quality and ship (about 1 day)
- Vitest and Testing Library. Unit tests for completeness, URL sanitizing, zod schemas and result parsing. Integration tests for the API handlers (Gemini mocked) and the UI flow profile → search → detail, including the error and empty states.
- ESLint (flat config), Prettier, husky and lint-staged.
- GitHub Actions: install, lint, typecheck, test, build.
- README (overview, screenshot placeholders, setup, env vars, scripts, deployment), short module docs, CLAUDE.md.
- Final full build and test run, a changelog, and next-step ideas.

**Working rules for every phase:** small commits with one concern each, on `claude-upgrade`, with no push unless you ask.
