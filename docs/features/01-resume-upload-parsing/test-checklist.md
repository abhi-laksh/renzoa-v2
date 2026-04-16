# Test Checklist: Resume Upload & Parsing

---

## Backend

### Upload Endpoint
- [ ] Accepts valid PDF under 5MB → returns 201 with resume ID and status `parsing`
- [ ] Rejects non-PDF files (docx, png, txt) → returns 400 `INVALID_FILE_TYPE`
- [ ] Rejects PDF over 5MB → returns 400 `FILE_TOO_LARGE`
- [ ] Rejects request with no file attached → returns 400
- [ ] Rejects unauthenticated request → returns 401
- [ ] Stores file in R2 with correct key pattern
- [ ] Creates resume row in DB with correct user_id
- [ ] Enqueues parse job with correct resume ID
- [ ] Optional title param is saved; defaults to filename when omitted
- [ ] Rate limiting triggers after threshold → returns 429

### List Endpoint
- [ ] Returns only resumes belonging to authenticated user
- [ ] Pagination works correctly (page, limit params)
- [ ] Status filter returns only matching resumes
- [ ] Returns empty array for user with no resumes
- [ ] Default sort is by `created_at` descending

### Detail Endpoint
- [ ] Returns resume with all sections when status is `parsed`
- [ ] Returns resume without sections when status is `parsing`
- [ ] Returns 404 for non-existent ID
- [ ] Returns 403 when accessing another user's resume

### Delete Endpoint
- [ ] Deletes resume row from DB
- [ ] Deletes associated sections from DB
- [ ] Deletes file from R2
- [ ] Returns 403 when deleting another user's resume
- [ ] Returns 404 for non-existent ID

### Download Endpoint
- [ ] Returns PDF binary with correct Content-Type and Content-Disposition
- [ ] Returns 404 if original file was deleted from R2
- [ ] Returns 403 when downloading another user's file

### Queue Consumer — Parse Job
- [ ] Extracts text from valid PDF
- [ ] LLM returns structured data matching section schemas
- [ ] All sections validated with Zod before DB insert
- [ ] Resume status transitions to `parsed` on success
- [ ] Resume status transitions to `failed` on extraction failure
- [ ] Resume status transitions to `failed` on LLM failure
- [ ] Retries transient LLM errors (up to 3 attempts)
- [ ] Handles empty text extraction gracefully (scanned PDF)

---

## Frontend

### Upload UI
- [ ] File picker accepts only PDF files
- [ ] Shows file name and size after selection
- [ ] Upload button disabled during upload
- [ ] Shows progress/loading indicator during upload
- [ ] Success → navigates to resume detail or list
- [ ] Error → shows toast with user-friendly message
- [ ] Drag-and-drop upload works

### Resume List
- [ ] Shows all user resumes with title, status, date
- [ ] Parsing status shows spinner/progress indicator
- [ ] Parsed status shows success indicator
- [ ] Failed status shows error indicator with retry option
- [ ] Empty state shows prompt to upload first resume
- [ ] Delete button triggers confirmation dialog
- [ ] After delete, resume removed from list without full refresh

### Resume Detail (Post-Parse)
- [ ] Shows all parsed sections in correct order
- [ ] Personal info displays formatted correctly
- [ ] Experience entries show company, title, dates, bullets
- [ ] Handles missing optional fields gracefully (no blank lines)
- [ ] Shows "Parsing..." state while resume is being processed
- [ ] Polls for status updates every 2 seconds while parsing
- [ ] Stops polling when status is `parsed` or `failed`
