# Edge Cases: Cover Letter Generation

---

## Generation

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 1 | Resume has minimal data (just personal info + 1 experience item) | Generation still runs but produces a shorter, less detailed letter. Show note: "Add more sections to your resume for a richer cover letter." |
| 2 | JD is very short or vague (<200 chars of useful content) | LLM produces a more generic letter. Show warning: "Limited job description may result in a less tailored cover letter." |
| 3 | Resume and JD are for completely different fields | LLM produces a letter with low relevance. Match score from tailoring (Feature 05) can inform this. Show warning if available. |
| 4 | LLM fabricates experience not in the resume | Prompt explicitly forbids this. Validate that company names and metrics in output exist in resume sections. Flag discrepancies in future iteration. |
| 5 | LLM returns content outside the expected JSON structure | Zod validation rejects it. Retry once with stricter prompt. If retry fails, mark as `failed`. |
| 6 | Generated letter exceeds 400 words | Accept it but show note in UI: "Consider shortening — most cover letters should be under 400 words." |
| 7 | User generates multiple cover letters for the same resume + JD combo | Allow it — each gets a unique ID. Different tones produce different letters. |

---

## Editing

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 8 | User clears all content from a section (e.g., empties the opening) | Allow empty strings. User may be rewriting from scratch. |
| 9 | User tries to edit a cover letter still in `generating` status | Return 400 `NOT_COMPLETED`. Frontend should disable editing until status is `completed`. |
| 10 | User pastes very long content into a section (1000+ words) | Allow it — user controls content. PDF export may overflow to 2 pages. Show length warning. |
| 11 | Auto-save fires but network is offline | Show "Offline" indicator. Queue mutation and retry on reconnect (same pattern as Feature 02 editor). |

---

## Export

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 12 | Cover letter content exceeds 1 page in PDF | Allow 2 pages but show warning: "Cover letters are typically 1 page. Consider shortening." |
| 13 | Personal info section missing from source resume | Render cover letter without header contact info. Show note: "Add personal info to your resume for a complete cover letter header." |
| 14 | User downloads cover letter PDF before editing | Download the LLM-generated content as-is. |

---

## Authorization & State

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 15 | Source resume is deleted after cover letter was generated | Cover letter remains accessible with its stored content. Source resume reference becomes stale — show "(Resume deleted)" in UI. |
| 16 | Source JD is deleted after cover letter was generated | Same as above — cover letter content is independent once generated. |
| 17 | User deletes cover letter while it's still generating | Set status to `failed`. Queue consumer checks status before writing — skips if not `pending`/`generating`. |
