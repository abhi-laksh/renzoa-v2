# Test Checklist: Cover Letter Generation

---

## Backend

### Generate Endpoint
- [ ] Creates cover letter record with status `pending`
- [ ] Enqueues `generate-cover-letter` job on task queue
- [ ] Returns 400 if resume is not in `parsed` status
- [ ] Returns 404 if resume or JD not found
- [ ] Returns 403 if resume or JD belongs to another user
- [ ] Defaults tone to `professional` when not provided
- [ ] Returns 400 for invalid tone value
- [ ] Rate limiting triggers after threshold

### Queue Consumer
- [ ] Produces valid cover letter content with all sections (greeting, opening, body, closing, signature)
- [ ] Content references actual experience from the resume
- [ ] Content maps to JD requirements
- [ ] Content matches selected tone
- [ ] Output validated with Zod before persisting
- [ ] Status transitions: `pending → generating → completed`
- [ ] On LLM failure: status transitions to `failed`
- [ ] Retries transient errors up to 3 times

### Get Cover Letter
- [ ] Returns full cover letter with content when completed
- [ ] Returns cover letter without content when still generating
- [ ] Returns 403 for another user's cover letter
- [ ] Returns 404 for non-existent ID

### Update Cover Letter
- [ ] Valid content update returns 200
- [ ] Invalid content schema returns 400 `VALIDATION_ERROR`
- [ ] Cannot edit while status is `generating` — returns 400
- [ ] `updatedAt` timestamp changes after update
- [ ] Returns 403 for another user's cover letter

### List Cover Letters
- [ ] Returns only cover letters belonging to authenticated user
- [ ] Pagination works correctly
- [ ] `resumeId` filter returns only matching cover letters
- [ ] Returns empty array for user with no cover letters

### Delete Cover Letter
- [ ] Deletes record from DB
- [ ] Returns 403 for another user's cover letter
- [ ] Returns 404 for non-existent ID

---

## Frontend

### Generation Form
- [ ] Resume picker shows only parsed resumes
- [ ] JD picker shows existing JDs with option to create new
- [ ] Tone selector with 3 options (professional, friendly, formal)
- [ ] Submit button triggers generation
- [ ] Loading state during generation
- [ ] Polls for status until completed or failed
- [ ] Error toast on generation failure

### Content Editor
- [ ] Displays all cover letter sections
- [ ] Each section is editable inline
- [ ] Auto-save with debounce (same pattern as resume editor)
- [ ] Saving/saved/error indicators
- [ ] Disabled while status is `generating`

### PDF Preview & Export
- [ ] Cover letter renders in PDF preview
- [ ] Header includes personal info from source resume
- [ ] Body includes all cover letter sections
- [ ] Download produces a valid single-page PDF
- [ ] Filename includes company name from JD

### Cover Letter List
- [ ] Shows all cover letters with status, JD title, tone, date
- [ ] Status indicators: pending (spinner), completed (check), failed (error)
- [ ] Delete button with confirmation dialog
- [ ] Empty state with prompt to create first cover letter
