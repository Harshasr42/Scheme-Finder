# Changelog

## Unreleased (branch `phase-3`)

### Phase 4: quality
- UI tests with Testing Library: components, and the home → results → scheme page flow with the API
  mocked (unverified verdict cap, search error and retry, empty results, eligibility errors never shown as
  a verdict, ungrounded warning, saving and clearing the profile).
- API tests for the request pipeline: method, body size, JSON and schema errors, 404 mapping, missing-key
  config error, and the API key never appearing in logs. 83 tests in all.
- ESLint (TypeScript and React hooks rules, zero warnings) and Prettier; the codebase is formatted with no
  change to the build output.
- Pre-commit hook (husky + lint-staged) and LF line endings for Windows checkouts.
- GitHub Actions CI: lint, format, typecheck, test, scheme data check, build, a key-leak check on `dist/`,
  and an audit of shipped dependencies.
- Docs: `CLAUDE.md`, `docs/DATA_GUIDE.md`, `docs/DEPLOY.md`.

### Phase 3: design
- Design tokens for colour, type and radius in light and dark, following the device with a toggle.
  WCAG AA contrast in both themes.
- Noto Sans for every supported script, loaded without blocking render; extra line height and a 14px floor
  for Indic text.
- Core components (Button, Field, Input, Select, Card, Badge, Toggle, YesNo, Skeleton, ErrorState,
  EmptyState) and trust components (VerdictBadge, SourceBadge, DeadlineBadge, SourceQuote).
- Redesigned home, profile, results and scheme pages. Scheme pages show the official wording under every
  rule.
- Scheme pages load on demand and the `motion` library is gone: main bundle 416 kB → 275 kB.

## 2026-11-29: Phases 1–2 (PR #1)
- Audit (`AUDIT.md`), Gemini calls moved to serverless functions, typed error states, strict TypeScript.
- App split into views, components and hooks; hash routing; profile saved on the device.
- Verified student data layer: record schema, data checks in the build, deterministic matcher, progressive
  questions, `/api/explain` with a fact check, review helper, trust UI and disclaimer.
