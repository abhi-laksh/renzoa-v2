# Edge Cases: JD-Based Resume Tailoring

---

## Job Description Input

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 1 | User pastes a very short/vague JD (just a job title and 2 bullet points) | LLM still extracts what it can. Show warning: "Limited JD content may result in less precise tailoring." |
| 2 | User pastes non-JD text (a news article, random paragraph) | LLM detects it's not a job description. Return 422 `INVALID_JD_CONTENT` with message: "The text doesn't appear to be a job description." |
| 3 | User submits a JD in a non-English language | LLM extracts requirements in the original language. Tailoring works cross-lingually if resume is in a different language — but warn user. |
| 4 | User pastes a JD with heavy HTML/markdown formatting | Strip tags before sending to LLM. Store cleaned text in `rawText`. |
| 5 | User submits same JD twice | Allow it — creates two separate records. User can delete duplicates. |

---

## URL Scraping

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 6 | URL is behind a login wall (LinkedIn "Sign in to view") | Scraper gets no useful content. Return 422 `SCRAPE_FAILED` with message: "Could not extract content. Please paste the job description text directly." |
| 7 | URL returns 404 or is unreachable | Return 422 `SCRAPE_FAILED` with appropriate message. |
| 8 | URL loads content dynamically via JavaScript (SPA job boards) | Static fetch gets empty/shell HTML. Return 422 with paste-text fallback. Future: headless browser. |
| 9 | URL page has multiple job listings (search results page) | Extraction may grab wrong content. Warn user to paste the specific job page URL, not a search results page. |
| 10 | URL response is very large (> 1MB HTML) | Truncate to first 500KB before parsing. Most JD content is in the first portion. |

---

## Tailoring Logic

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 11 | JD requires skills the user doesn't have at all | Do NOT fabricate experience. Only reframe existing content. Changes list may be short. Show note: "Some JD requirements don't match your current experience." |
| 12 | JD and resume are already well-aligned | Match score is high (85+). Few or no changes suggested. Show: "Your resume is already well-tailored for this role." |
| 13 | Resume has minimal content (1-2 sections) | Tailoring still runs but produces limited changes. Suggest user complete their resume first. |
| 14 | JD is for a completely different field than the resume | LLM produces low match score. Changes may feel forced. Show warning: "This role appears to be in a different field than your experience." |
| 15 | LLM over-tailors by changing factual content (company names, dates) | Zod validation ensures structural fields (company, dates) are unchanged. Only content fields (bullets, summary text) are modifiable. |
| 16 | LLM returns changes referencing sections that were deleted after tailoring was triggered | Filter out changes with invalid sectionIds before persisting. |

---

## Applying Changes

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 17 | User applies changes with `createCopy: true` but has hit a resume limit (future) | Return 403 with upgrade message. |
| 18 | User applies changes but the original section was edited since tailoring started | Check if current field value matches `original`. If not, show warning: "This section has changed. Apply anyway?" |
| 19 | User selects 0 changes and clicks "Apply" | Return 400 — at least one change must be selected. |
| 20 | User applies changes, then wants to undo | If `createCopy: true`, just delete the copy. If `createCopy: false`, no automatic undo — user can re-analyze and manually revert. Post-MVP: version history. |
| 21 | Applying changes with `createCopy: true` — do sections not mentioned in changes get copied? | Yes. The new resume is a full copy of the original with selected changes applied. All unchanged sections are copied as-is. |

---

## Performance

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 22 | Tailoring takes > 30s (2 sequential LLM calls) | Queue timeout at 60s. Mark as `failed` if exceeded. User can retry. |
| 23 | Multiple users tailoring simultaneously | Queue handles concurrency. Jobs processed independently. |
| 24 | User triggers tailoring on same resume + same JD again | Allow it — creates a new tailored_resumes record. Previous result is still accessible. |
