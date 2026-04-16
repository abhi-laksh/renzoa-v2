# Test Checklist: Key Concepts & Topics

---

## Backend

### Trigger Extraction
- [ ] Enqueues `extract-key-concepts` job and returns 201
- [ ] Returns 400 if JD has no `parsedData`
- [ ] Returns 403 for another user's JD
- [ ] Returns 404 for non-existent JD
- [ ] Rate limiting triggers after threshold

### Queue Consumer
- [ ] Produces 8-15 concepts from a typical JD
- [ ] Each concept has `id`, `name`, `category`, `explanation`, `relevance`
- [ ] Categories are valid (`technology`, `methodology`, `domain`, `tool`, `concept`)
- [ ] Explanations are 2-4 sentences
- [ ] Output validated with Zod before persisting
- [ ] Concepts stored in `keyConcepts` column on `job_descriptions`
- [ ] Re-extraction overwrites previous concepts

### Get Concepts
- [ ] Returns concepts array when populated
- [ ] Returns `keyConcepts: null` when not yet extracted
- [ ] Returns 403 for another user's JD
- [ ] Returns 404 for non-existent JD
- [ ] Concepts also returned in `GET /job-descriptions/:id` response

---

## Frontend

### Concept Extraction
- [ ] "Extract Key Concepts" button visible on JD detail page
- [ ] Button triggers extraction request
- [ ] Loading state during extraction
- [ ] Polls until concepts are available
- [ ] Error toast on extraction failure
- [ ] Button changes to "Re-extract" when concepts already exist

### Concept Display
- [ ] Concepts displayed as cards/accordion items
- [ ] Grouped by category with category headers
- [ ] Category badges with distinct colors (technology=blue, methodology=green, etc.)
- [ ] Explanation visible on each card (or expandable)
- [ ] Relevance note shown below explanation
- [ ] Empty state: "No key concepts yet" with extract button

### Integration
- [ ] Concepts section visible on JD detail page
- [ ] Protected route — redirects to login if unauthenticated
- [ ] Works with JDs of varying lengths and domains
