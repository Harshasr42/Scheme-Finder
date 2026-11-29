# YojanaSetu

A guide to Indian government scholarships that students can trust. Scheme facts come from official
sources, stored with a source link and date. **Code decides eligibility. The AI only explains or translates
verified text and never adds facts.**

## Commands

| Command | Use |
|---|---|
| `npm run typecheck` | Fast type check. Run after every edit. |
| `npm run lint` | ESLint, zero warnings allowed |
| `npm test` | Vitest (server tests in Node, UI tests opt into jsdom) |
| `npm run format` | Prettier |
| `npm run build` | `data:check`, then the Vite build |
| `npm run review:scheme <id>` | Print a scheme record next to its source text |
| `npx vite --port 3001` | Frontend only. **Never use port 3000.** |
| `npx vercel dev --listen 3001` | Frontend + `/api` (needs `GEMINI_API_KEY` in `.env`) |

## Layout

```
api/      Thin Vercel handlers: search, eligibility, explain
server/   Gemini client, prompts, request pipeline (http.ts), fact check, Redis
shared/   Zod schemas, matcher (match.ts), record schema, generated verified data
src/      React app: views/, components/ (ui/ = primitives), hooks/, lib/
data/     schemes/<id>.json records and sources/<id>.txt official text
docs/     DATA_GUIDE.md (adding a scheme), DEPLOY.md (Vercel checklist), MANUAL_TESTING.md
```

## Rules that must not break

- **Never guess scheme data.** Unknown values are `null` and are shown as "not stated". Only `approved`
  records ship. See `docs/DATA_GUIDE.md`.
- **Unverified (AI-only) results never show "Likely eligible"**; the best is "Possibly eligible
  (unverified)". Any blank profile field gives `needs_details`. Enforced in `server/gemini.ts`
  (`enforceVerdict`) and `src/lib/verdict.ts`.
- **Verified verdicts come from `shared/match.ts`**, never from the AI. `/api/explain` looks the record up
  by id on the server and drops AI text containing a number that isn't in the record.
- **An API error is never shown as a verdict.** Errors use `ErrorState` with a retry.
- **Secrets are server-only** (`process.env` in `server/`). Never use `define` or a `VITE_` prefix for them.
  Never print or commit `.env`.
- **No Aadhaar number, phone or address fields.** The profile stays on the device.

## UI

- All colours and fonts are tokens in `src/index.css` (light and dark). Use `bg-paper`, `text-ink`,
  `border-line`, `bg-brand` etc., never raw Tailwind palette colours.
- Build with the primitives in `src/components/ui/` (Button, Field/Input/Select, Card, Badge, Toggle,
  YesNo, Skeleton, ErrorState, EmptyState).
- Body text, hints and errors are at least 15px (`text-sm`); `text-xs` (13px) is for badges and captions.
  Text marked `lang` in an Indic script never goes below 14px.
- `#/design` (component gallery) and `#/design/verified` (verified page with test data) exist in dev only.

## Working style

- Small commits, one concern each. The pre-commit hook runs ESLint and Prettier on staged files.
- CI (`.github/workflows/ci.yml`) must stay green.
- Push the working branch when asked; never merge to `main` without the owner.
