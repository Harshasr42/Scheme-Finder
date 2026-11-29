# Manual test notes

Automated tests arrive in Phase 4. Until then, run these checks by hand after changing search, grounding or error handling.

**Setup:** put `GEMINI_API_KEY` in `.env`, then run `npm start`. To keep a second instance off your main port, use `npx vercel dev --local --listen 3100`. Restart after any `.env` change. Server lines appear in the terminal as `[api:search] ...`.

API calls can be made from a second terminal:
```bash
curl -s -X POST http://localhost:3000/api/search -H "content-type: application/json" -d '{"query":"farmer"}'
```

## 1. Grounded path (key has grounding quota)
`GEMINI_GROUNDING` unset or `on`.
- [ ] API: `"ok":true`, `"grounded":true`, and a non-empty `schemes` array.
- [ ] Terminal: **no** `retrying once without grounding` line.
- [ ] UI (Get Started → Find Schemes): results show **no** amber "may be outdated" notice.
- [ ] Scheme detail: the header link says **Official Portal** and opens the model-provided http(s) URL. If no link was provided, it says **Search on myscheme.gov.in**.

## 2. Fallback path (grounding rejected, e.g. a free key with no grounding quota)
`GEMINI_GROUNDING` unset or `on`, with a key whose grounding calls return 429.
- [ ] Terminal: `[api:search] grounded call failed (status=429); retrying once without grounding`.
- [ ] API: `"ok":true`, `"grounded":false`.
- [ ] Every `officialLink` is either `""` or an `https?://…gov.in` / `…nic.in` URL. No `.org` or `.com` links.
- [ ] UI: the amber notice *"These results may be outdated. Please verify on the official government website before applying."* appears above the results **and** on the scheme detail page.
- [ ] For a scheme with a `.gov.in` link, the header and bottom buttons show **Department website (unverified)** *and* **Search on myscheme.gov.in**. The words "Official Portal" never appear.
- [ ] For a scheme with an empty link, both the header link and the bottom button say **Search on myscheme.gov.in** and open `https://www.myscheme.gov.in/search`.

## Eligibility verdicts (any path)
The API returns `verdict`: `likely_eligible` | `needs_details` | `likely_not_eligible`. There is no `isEligible` and no `confidenceScore`.
- [ ] **Possibly eligible (unverified)** (grey: unverified results never use the green "eligible" colour): complete profile that meets every criterion, with nothing left under "Needs Verification". AI-only results never show "Likely eligible".
- [ ] **Things left to verify**: e.g. a complete farmer profile opening PM-KISAN, where land ownership appears under "Needs Verification", must show **Need more details**. The server enforces this.
- [ ] **Need more details** (amber): leave Income and Occupation blank and open PM-KISAN. The panel lists the missing fields ("Annual family income", "Occupation"), and **Add your details** opens the profile screen.
- [ ] **Likely not eligible** (red): a complete profile that clearly fails, e.g. occupation "Retired government employee", Farmer off, for PM-KISAN. The words "Not Eligible" never appear on their own.
- [ ] **The rule**: the same failing profile with Income left blank must show **Need more details**, never Likely not eligible. The server enforces this even if the model disagrees.
- [ ] The Documents list shows for Possibly eligible and Need more details, and is hidden for Likely not eligible.

## Eligibility wording (any path)
- [ ] No "% match" or confidence figure anywhere.
- [ ] The reasoning, simplified explanation and "Needs Verification" items address you as "you" and never say "the user".
- [ ] Leave Age, Income and Occupation blank and open a scheme. "Based on your details" shows them as *not provided*, and the reasoning says things like "You haven't provided…" instead of treating them as 0.
- [ ] Run the same search again: the response comes from the browser cache (no new terminal line). In a new tab it calls the API again, because ungrounded results are not stored in the 24h server cache.

## 3. Grounding off
Set `GEMINI_GROUNDING=off`, then restart.
- [ ] API: `"grounded":false`, with **no** `grounded call failed` line (it never tries grounding).
- [ ] UI: same notice and link behaviour as path 2.

## 4. Real failures still show typed errors (no fallback)
- [ ] **Bad key** (`GEMINI_API_KEY="invalid"`): API returns HTTP 502 `UPSTREAM_ERROR`. The terminal shows `status=400 ... API key not valid` and no retry line. The UI shows "Couldn't load schemes" with **Try again**.
- [ ] **No key** (remove the line): HTTP 500 `CONFIG_ERROR`, "The server is not configured…".
- [ ] **Invalid input**: `-d '{"query":1}'` returns HTTP 400 `BAD_REQUEST`.
- [ ] **Eligibility failure** (bad key, open any scheme): the panel shows "Couldn't check eligibility" with **Try again**, never "Not Eligible".
- [ ] The terminal never prints the API key, only `[REDACTED]` if it appears in an upstream message.

## Last verified (2026-11-29, free key with no grounding quota, `gemini-3-flash-preview`)
| Path | Result |
|---|---|
| 2. Fallback | ✅ 429 → retried → 5 schemes, `grounded:false`, non-gov links blanked |
| 3. Grounding off | ✅ `grounded:false`, no grounded attempt |
| 4. Bad key | ✅ 502 `UPSTREAM_ERROR`, no retry |
| 1. Grounded | ⏸ Not verifiable: the key has no grounding quota |
| UI notice and link | ⏸ Verified at code level and in the served bundle; click-through not yet checked in a browser |
