# Test Checklist: JD-Based Resume Tailoring

---

## Backend

### Job Description Submission
- [ ] Text submission creates JD record with parsed data
- [ ] LLM extracts requirements, responsibilities, keywords, skills
- [ ] rawText under 100 chars returns 400 `JD_TOO_SHORT`
- [ ] rawText over 20,000 chars returns 400 `JD_TOO_LONG`
- [ ] URL submission scrapes page and creates JD record
- [ ] Unsupported/unreachable URL returns 422 `SCRAPE_FAILED`
- [ ] JD belongs to authenticated user

### Tailoring Trigger
- [ ] Creates tailored_resumes record with status `pending`
- [ ] Enqueues tailoring job
- [ ] Returns 400 if resume is not parsed
- [ ] Returns 404 if JD doesn't exist or belongs to another user

### Queue Consumer — Tailoring
- [ ] Produces changes comparing resume sections to JD requirements
- [ ] Changes reference valid section IDs and fields
- [ ] Match score is 0–100 and reflects alignment
- [ ] Status transitions: `pending → tailoring → completed`
- [ ] On failure: status transitions to `failed`
- [ ] Does NOT fabricate experience the user doesn't have

### Apply Changes
- [ ] `createCopy: true` creates a new resume with tailored sections
- [ ] `createCopy: false` modifies original resume sections
- [ ] Only specified changeIds are applied
- [ ] New resume title includes company name
- [ ] Skipped changes (not in changeIds) are not applied

### List Job Descriptions
- [ ] Returns only JDs belonging to authenticated user
- [ ] Pagination works correctly

---

## Frontend

### JD Input
- [ ] Text area accepts pasted JD content
- [ ] URL input field with "Extract" button
- [ ] Shows extracted title and company after submission
- [ ] Shows parsed keywords as tags
- [ ] Loading state during JD parsing
- [ ] Error state with retry for failed URL extraction

### Tailoring Flow
- [ ] "Tailor Resume" button selects JD and triggers tailoring
- [ ] Loading/progress state during tailoring
- [ ] Polls until completed or failed

### Changes Review
- [ ] Each change shows side-by-side diff (original vs tailored)
- [ ] Reason text explains why each change was made
- [ ] Checkbox to select/deselect individual changes
- [ ] "Select All" / "Deselect All" toggle
- [ ] Toggle for "Create copy" vs "Modify original"
- [ ] "Apply Selected" button creates resume with chosen changes

### Match Score
- [ ] Score displayed prominently (0–100)
- [ ] Color coded: red/yellow/green
- [ ] Brief explanation of what the score means

### JD History
- [ ] Can view previously submitted JDs
- [ ] Can re-use a JD to tailor a different resume
- [ ] Can delete old JDs
