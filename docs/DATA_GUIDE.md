# Adding a verified scheme

Verified schemes are the only facts YojanaSetu states as checked. Each one is a JSON record copied by hand
from an official source, reviewed by a person, and approved. Code decides eligibility from the record; the AI
only re-words or translates it.

## The rules

- **Never guess.** If the source doesn't state a value, it is `null`. The page then says "Not stated in the
  official source" instead of inventing one.
- **One source at a time.** No bulk scraping. Work from the official page text or PDF for that scheme.
- **Every rule quotes its sentence.** Each rule has a `source_quote` copied word for word from the source.
- **Only `approved` records ship.** Drafts are validated but never reach the app.
- **Deadlines stay unverified** unless someone checked them on the official portal. Set
  `deadline_verified_on` only then.

## Files

| File | What it holds |
|---|---|
| `data/schemes/<id>.json` | The record. The file name must match its `id`. |
| `data/sources/<id>.txt` | The official text the record was checked against: the source URL and the date read on the first lines, then the pasted text. Required for an approved record. |
| `shared/schemes.generated.ts` | Approved records only, written by `npm run data:build`. Committed; don't edit by hand. |
| `shared/schemeRecord.ts` | The zod schema: every field and rule, and what each means. |

`id`: lowercase letters, digits and single hyphens, e.g. `nsp-post-matric-disabilities`.

## Steps

1. Save the official text as `data/sources/<id>.txt`, with the URL and the date you read it at the top.
2. Write `data/schemes/<id>.json` with `"review_status": "draft"`. Fill only what the source states.
   - Add a rule key only when the source states that criterion. Mark it `mandatory: true` unless the source
     says it's optional or a preference.
   - `family_income_max.inclusive`: `true` for "not exceeding" / "up to", `false` for "less than".
   - Conditions code can't check (e.g. "course on the approved list") go in `rules.other_conditions`; the
     student confirms each one on the scheme page.
   - A new option value (a course type, a category group) must be added to `shared/studentOptions.ts` first.
3. Review: `npm run review:scheme <id>`. It prints each field next to the matching source lines and flags
   - rule quotes not found in the source,
   - list items not found word for word,
   - numbers that aren't in the source,
   - fields the source doesn't state.
4. Fix anything flagged, then set `"review_status": "approved"` and `"last_verified"` to today's date.
5. `npm run data:build` to regenerate `shared/schemes.generated.ts`.
6. `npm test` and `npm run build`. Commit the record, its source text and the generated file together, one
   scheme per commit.

## What the build checks

`npm run build` (and CI) runs `npm run data:check` first, which fails when:

- a record isn't valid JSON or doesn't match the schema,
- a file name doesn't match its record's `id`,
- an approved record has no `data/sources/<id>.txt`,
- an approved record's rule quote can't be found in its source text (case and spacing are ignored),
- `shared/schemes.generated.ts` is out of date.

## Correcting a record

Treat a correction like a new review: update the source text if the official page changed, fix the record,
run `review:scheme`, bump `last_verified`, rebuild, and commit with the reason in the message.
