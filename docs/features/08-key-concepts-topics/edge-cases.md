# Edge Cases: Key Concepts & Topics

---

## Extraction

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 1 | JD has no `parsedData` yet (just raw text, not parsed) | Return 400 `JD_NOT_PARSED`. Concepts depend on structured keywords/skills from JD parsing. |
| 2 | JD is very short or vague (few keywords) | LLM extracts fewer concepts (may produce < 8). Accept if >= 3 concepts. Show note: "Limited job description produced fewer concepts." |
| 3 | JD is for a non-technical role (e.g., sales, marketing) | Concepts focus on domain knowledge, tools, and methodologies relevant to the role. Categories shift toward `domain` and `methodology`. |
| 4 | JD mentions very niche/obscure technologies | LLM should explain them factually. If the LLM doesn't know a technology, it should say so rather than hallucinate an explanation. |
| 5 | LLM returns concepts not mentioned in the JD | Filter out concepts whose names don't appear in the JD text or `parsedData.skills`/`parsedData.keywords`. Accept closely related concepts (e.g., "React" concept for a JD mentioning "Next.js"). |
| 6 | Re-triggering extraction on a JD that already has concepts | Overwrite previous concepts. New extraction may produce slightly different results (temperature 0). |
| 7 | Concurrent extraction requests for the same JD | Second request should return success — queue will process and overwrite. No conflict. |

---

## Display

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 8 | All concepts are the same category | Show them in a flat list without category grouping. No empty group headers. |
| 9 | Explanation is very long (5+ sentences) | Display as-is but consider truncating with "Show more" in UI. Zod validation caps at ~500 chars per explanation. |
| 10 | Concept name is very long (multi-word technical term) | Display full name. No truncation. |
| 11 | `keyConcepts` is null (extraction not triggered or in progress) | Show "No key concepts yet" with a "Extract Concepts" button. |

---

## Authorization

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 12 | User tries to extract concepts from another user's JD | Return 403. |
| 13 | JD is deleted after concepts were extracted | Concepts are stored on the JD row — they're deleted together. |
