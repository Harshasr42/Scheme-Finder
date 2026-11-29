# YojanaSetu handoff

Last updated: 2026-11-29. Branch `claude-upgrade` was merged to `main` in PR #1 (`a0fca48`). Phases 3 and 4 are on branch `phase-3` (pushed, not merged).

**Goal:** a guide to government schemes that people can trust, starting with students (scholarships and education aid). Scheme facts come from official sources and are stored with a source link and a date. Code decides eligibility. The AI only explains or translates verified text, and never adds facts.

## 1. What's done

### Phase 1: audit
- `AUDIT.md` covers the starting state: the Gemini key was bundled into the browser, errors were shown as "Not Eligible", there were no tests, and the dependencies were vulnerable.

### Phase 2a: security and backend
- Gemini calls now run in Vercel serverless functions (`api/`, `server/`), so the key no longer reaches the browser.
- API errors show real error states. Search falls back to ungrounded results when grounding is unavailable, with a warning and a myscheme.gov.in link.
- TypeScript strict mode is on. `npm audit fix` cut the vulnerabilities from 22 to 2. The model is set by an env variable, and `.env.example` and the README were rewritten.
- The profile gained a Gender field, and its completeness check was fixed.

### Phase 2b: frontend structure
- `App.tsx` was split into views, components and hooks. A hash router gives deep links and working Back/Forward.
- The profile and the chosen language are saved on the device. Stale responses are ignored, identical in-flight requests share one call, and results are cached for the tab.
- Age and income are validated inline. Only http(s) official links are shown, including results restored from cache.
- Unused dependencies were removed, build tools moved to devDependencies, and `npm run clean` now works on Windows.

### Step 0 fixes
- Three verdicts: `likely_eligible`, `needs_details` and `likely_not_eligible`. The confidence score and "% match" are gone.
- Unverified results can't claim "Likely Eligible" (see the decisions section).
- The income field is labelled "Annual family income", with helper text.
- "Student" no longer appears twice in "Based on your details". State and category start blank instead of "Maharashtra" and "General".
- The ~10s search shows a loading state (`SearchProgress.tsx`).

### Phase 2c: verified student data layer
- **Record schema:** zod, in `shared/schemeRecord.ts`. Each rule is marked mandatory or optional and carries a `source_quote`. Unknown values are `null` and get flagged. Records have `review_status` (draft/approved) and `requires_nsp_otr`.
- **Storage and validation:** records go in `data/schemes/<id>.json`, and source text in `data/sources/<id>.txt`. `npm run build` runs `data:check` first. It fails on an invalid record, on an approved record with no source text, or on a rule quote that can't be found in the source text.
- **Matcher:** `shared/match.ts` is pure and tested (35 tests). Deadline status is one of open, not open yet, closed or unverified.
- **Student profile:** all fields are optional, each with a "why we ask" line, and stored on the device only. They are asked progressively on each scheme page. There are no Aadhaar number, phone or address fields.
- **AI:** `/api/explain` looks the record up on the server by id. If the AI text contains a number that isn't in the record, the English original is shown instead. English needs no AI call. Search shows verified schemes first, and AI results are labelled "Not verified".
- **Review helper:** `npm run review:scheme <id>`.
- **Trust UI:** `#/verified/<id>` shows the source, last-verified date, deadline, verdict and reasons, documents, steps (including NSP One Time Registration), the grievance link and Report an error.
- **Disclaimer:** in the footer and on every verified page.
- Vitest was pulled forward from Phase 4 (57 tests).

### Phase 3: design (approved at the checkpoint)
- Tokens for colour, type and radius in `src/index.css`, light and dark. Dark mode follows the device, with a toggle. Contrast passes WCAG AA in both themes.
- Noto Sans for every script. Hints and errors are at least 15px, badges and captions 13px, and Indic text never below 14px.
- Core and trust components in `src/components/ui/` and `src/components/`. Disabled buttons are flat and grey.
- Home, profile, results and both scheme pages are redesigned. Every rule shows its official wording.
- Scheme pages load on demand and `motion` was removed, so the main bundle went from 416 kB to 275 kB.
- The dev-only `#/design` gallery and `#/design/verified` preview are not in production builds.

### Phase 4: quality (no UI changes)
- 83 tests: unit, API pipeline and Testing Library UI flows, with the API mocked.
- ESLint with zero warnings and Prettier. The Prettier pass left the build output byte-identical.
- Husky + lint-staged pre-commit hook, and `.gitattributes` keeps LF line endings.
- GitHub Actions CI: lint, format, typecheck, test, data check, build, a key-leak check on `dist/`, and `npm audit --omit=dev`.
- Docs: `CLAUDE.md`, `docs/DATA_GUIDE.md`, `docs/DEPLOY.md` and `CHANGELOG.md`, plus an updated README.

## 2. Decisions we made

- **Report an error:** placeholder for now. `REPORT_ERROR_URL` in `src/config.ts` is `""`, and until it's filled the button says reporting isn't set up. It must be filled before shipping.
- **Verdict rules, unverified (AI-only) results:**
  - Any profile field that is "not provided" gives `needs_details`, whatever the AI said.
  - A non-empty "needs verification" list from the AI also turns `likely_eligible` into `needs_details`.
  - "Likely Eligible" never appears on unverified results. The best they can show is "Possibly eligible (unverified)".
- **Verdict rules, verified records (matcher):**
  - A value the user gave that fails a mandatory rule gives `likely_not_eligible`, even if other fields are blank.
  - Otherwise, any mandatory rule that is blank or an unconfirmed condition gives `needs_details`.
  - Otherwise the verdict is `likely_eligible`. Optional rules only add reasons.
  - Income 0 is a real answer; blank is not.
  - The family income limit is inclusive or exclusive according to the source wording.
- **Scope:** students first (scholarships and education aid). Other groups come later.
- **Pilot: 5 to 15 schemes.**
  - The proposed list is 10 NSP central and 5 Karnataka SSP schemes, names only, taken from the official lists.
  - 3 get built end to end first: one central pre-matric, one central post-matric and one Karnataka scheme. The rest follow in batches.
  - Deadlines stay "unverified" unless you confirm them against the official portal, because sources disagree on 2026-27 dates.
- **Data rules:**
  - Never guess scheme data. Unknown fields stay `null` and get flagged.
  - No bulk scraping. You send official page text, PDFs or URLs one at a time, I extract a draft, and you verify it with `review:scheme`.
  - Only `approved` records ship.
- **Agreed stops:**
  - Plan mode and your approval before each phase.
  - STOP after 2c with a summary and sample records (reached; waiting on sources).
  - Phases 3 and 4: stop only for your documents, one design checkpoint (done) and before deployment.
- **Working rules:**
  - Small commits, one concern each.
  - Test servers run on port 3001, never 3000. If 3001 is busy (an old Vite from the OneDrive copy held it), use 3002.
  - Push `phase-3` at checkpoints and phase ends. Don't merge to `main`.
  - Secrets are never printed or committed, and `.env` stays ignored.

## 3. What's left, in order

1. **Pilot data:** you confirm the 15-name list (`#` lists below), then send the source for the first starred scheme. I write a draft record, you review it with `review:scheme`, and it's approved and committed (one commit per record). Repeat for the other two starred schemes, then batch the rest.
   - Starred: NSP Pre Matric Scholarship for Students with Disabilities; NSP Post Matric Scholarship for Students with Disabilities; Karnataka Pre-Matric Scholarship for SC students (classes 9 and 10).
2. **Test the real Gemini translation** end to end with `vercel dev --listen 3001` and your key. Until now only the mocked tests have covered it.
3. **Fill `REPORT_ERROR_URL`.**
4. **Deployment (STOP: needs your go-ahead):** work through `docs/DEPLOY.md`. You'll need the Vercel project, env vars, Upstash, and a budget alert on the key.
5. **Merge `phase-3` into `main`** through a PR once you've reviewed it and CI is green.

## 4. Documents I still need from you

- **Confirmation of the pilot list**, including the student group I gave each name, plus any swaps. "SC Post Matric Scholarship (GoI)" on the Karnataka portal is a possible substitute.
- **Official page text or a PDF for each pilot scheme**, one at a time, starting with the three starred ones.
- **Confirmed deadlines** for any scheme where you've checked the official portal. Without them, deadlines stay unverified.
- **The contact email or GitHub issues URL** for Report an error.
- **A Gemini API key** in your local `.env` (never sent to me) so the live translation can be tested.

Proposed pilot names (from scholarships.gov.in and ssp.karnataka.gov.in, read 2026-11-29):

| # | NSP central | Karnataka SSP |
|---|---|---|
| 1 | ★ Pre Matric Scholarship For Students With Disabilities | ★ Pre-Matric Scholarship for SC students, classes 9 and 10 |
| 2 | ★ Post Matric Scholarship For Students With Disabilities | Postmatric Scholarship for ST Students |
| 3 | Scholarship For Top Class Education For Students With Disabilities | Vidyasiri Food and Accommodation Scheme |
| 4 | National Means Cum Merit Scholarship | Vidyasiri scheme for minorities |
| 5 | PM-USP Central Sector Scheme of Scholarship (CSSS) | Scholarship for Disable students |
| 6 | Central Sector Scholarship of Top Class Education for SC Students | |
| 7 | National Fellowship and Scholarship for Higher Education of ST Students | |
| 8 | PM YASASVI Top Class Education in College for OBC, EBC and DNT Students | |
| 9 | AICTE Pragati Scholarship (Girl Students, Technical Degree) | |
| 10 | AICTE Saksham Scholarship (Specially Abled, Technical Degree) | |

## 5. Known issues

- **No verified records yet.** `data/schemes/` is empty, so every search falls back to "Not verified" AI results.
- **The Report an error button doesn't work yet** (placeholder).
- **The live Gemini translation hasn't been tested**; only the mocked tests cover it.
- **`npm audit` finds 42 vulnerabilities in dev-only packages**, most likely from the `vercel` CLI. Shipped packages have 0, and CI checks this.
- **Leftover packages on disk** (tsx, esbuild) remain from the dependency removal. They're harmless; `npm prune` clears them.
- **The `dev` and `start` scripts bind port 3000.** Use `--listen 3001` / `--port 3001` for test runs.
- **The Karnataka postmatric portal** failed with a certificate error when its list was read, so its schemes could only be read from ssp.karnataka.gov.in.
- **The NSP list has no minority scholarships today**, so minority coverage depends on Karnataka (Vidyasiri for minorities).
- **CI hasn't run on GitHub yet.** The first push of `.github/workflows/ci.yml` triggers it. Check the Actions tab.
- **The screenshots used mocked API data** (no key yet). The live search and translation are still untested.
