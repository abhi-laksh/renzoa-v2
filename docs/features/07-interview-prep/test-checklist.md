# Test Checklist: Interview Preparation

---

## Backend

### Generate Endpoint
- [ ] Creates interview prep record with status `pending`
- [ ] Enqueues `generate-interview-prep` job
- [ ] Returns 400 if resume is not in `parsed` status
- [ ] Returns 404 if resume or JD not found
- [ ] Returns 403 if resume or JD belongs to another user
- [ ] Rate limiting triggers after threshold

### Queue Consumer
- [ ] Produces 10-15 questions across all 4 categories
- [ ] Every question has an `id`, `category`, `question`, `suggestedAnswer`
- [ ] Behavioral questions reference actual resume experience
- [ ] Technical questions align with JD skills
- [ ] Behavioral answers follow STAR format
- [ ] Output validated with Zod before persisting
- [ ] Status transitions: `pending → generating → completed`
- [ ] On LLM failure: status transitions to `failed`
- [ ] Retries transient errors up to 3 times

### Get Interview Prep
- [ ] Returns full question list when completed
- [ ] Returns without questions when still generating
- [ ] Returns 403 for another user's interview prep
- [ ] Returns 404 for non-existent ID

### List Interview Preps
- [ ] Returns only interview preps belonging to authenticated user
- [ ] Pagination works correctly
- [ ] `resumeId` filter works
- [ ] `questionCount` included in list response
- [ ] Returns empty array when user has none

### Delete Interview Prep
- [ ] Deletes record from DB
- [ ] Returns 403 for another user's interview prep
- [ ] Returns 404 for non-existent ID

---

## Frontend

### Generation Form
- [ ] Resume picker shows only parsed resumes
- [ ] JD picker shows existing JDs with option to create new
- [ ] Submit triggers generation
- [ ] Loading state during generation
- [ ] Polls for status until completed or failed
- [ ] Error toast on failure

### Questions Display
- [ ] All questions displayed with category labels
- [ ] Category tabs filter questions by type
- [ ] Tab shows count (e.g., "Behavioral (5)")
- [ ] Empty categories are hidden
- [ ] "All" tab shows all questions

### Question Card
- [ ] Shows question text prominently
- [ ] Suggested answer collapsed by default
- [ ] "Show answer" button reveals answer
- [ ] Tips shown below answer (if present)
- [ ] Category badge (behavioral/technical/situational/general)
- [ ] Smooth expand/collapse animation

### Interview Prep List
- [ ] Shows all preps with JD title, question count, date
- [ ] Status indicators: pending (spinner), completed (check), failed (error)
- [ ] Delete button with confirmation
- [ ] Empty state with prompt to create first prep
- [ ] Protected route — redirects to login if unauthenticated
