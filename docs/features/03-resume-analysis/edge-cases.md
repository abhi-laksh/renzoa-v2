# Edge Cases: Resume Analysis & ATS Scoring

---

## Analysis Execution

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 1 | Resume has only 1 section (e.g., just personal_info) | Analysis still runs but scores low on completeness. Issues list includes `missing_section` for key sections. |
| 2 | Resume has no bullet points in experience | Impact score very low. Issues include `content_gap` for each experience item. |
| 3 | LLM returns scores outside 0–100 range | Clamp to 0–100 during Zod validation. Log anomaly. |
| 4 | LLM returns suggestion referencing a section that was deleted | Filter out suggestions with invalid sectionIds before persisting. |
| 5 | User triggers analysis, then edits resume, then views old analysis | Analysis reflects state at time of analysis. Show "Resume has changed since this analysis" banner with re-analyze button. |
| 6 | User triggers analysis on a resume with 0 sections | Return 400 `RESUME_EMPTY` — nothing to analyze. |

---

## Apply Suggestions

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 7 | User applies suggestion but the target field was edited since analysis | Check if current value matches `original`. If not, show warning: "This field has changed. Apply anyway?" |
| 8 | User applies all suggestions at once (batch) | Process sequentially on client. Each apply is a separate API call. Show progress. |
| 9 | Suggestion's improved text is identical to original (LLM error) | Filter these out before displaying. Don't show no-op suggestions. |
| 10 | Applying suggestion fails (network error) | Show error on that specific card. Other suggestions unaffected. Retry button. |

---

## Scoring Consistency

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 11 | Same resume analyzed twice yields different scores | Minimize by using temperature 0 and deterministic prompts. Accept ±3 point variance as normal. |
| 12 | Non-English resume analyzed | Analysis still works (LLM is multilingual). Issue detection may be less accurate for non-English. Show disclaimer. |
| 13 | Very short resume (student, first job) | Don't penalize for missing years of experience. Adjust rubric to evaluate relative to career stage if detectable. |
| 14 | Very long resume (academic CV, 5+ pages) | Truncate to first ~8000 tokens for LLM. Note in analysis that only first portion was reviewed. |
