# Test Checklist: Resume Analysis & ATS Scoring

---

## Backend

### Trigger Analysis
- [ ] Creates analysis record with status `pending`
- [ ] Enqueues analysis job on task queue
- [ ] Returns 400 if resume is not in `parsed` status
- [ ] Returns 403 for another user's resume
- [ ] Rate limiting works (e.g., max 3 analyses per resume per hour)

### Queue Consumer
- [ ] Processes job and produces valid scores (0–100)
- [ ] Issues array contains valid types and severities
- [ ] Suggestions reference real section IDs from the resume
- [ ] Status transitions: `pending → analyzing → completed`
- [ ] On LLM failure: status transitions to `failed`
- [ ] Retries transient errors up to 3 times

### Get Analysis
- [ ] Returns full analysis with scores, issues, suggestions
- [ ] Returns 404 for non-existent analysis ID
- [ ] Returns 403 for another user's resume
- [ ] Latest endpoint returns most recent completed analysis
- [ ] Latest endpoint returns 404 when no analysis exists

### Apply Suggestion
- [ ] Updates the correct field in the correct section
- [ ] Returns 400 if suggestion already applied
- [ ] Section's `updatedAt` changes after apply
- [ ] Applying a bullet suggestion updates the correct array index

### Dismiss Suggestion
- [ ] Marks suggestion as dismissed
- [ ] Dismissed suggestion not returned in future fetches (or marked)

---

## Frontend

### Analysis Trigger
- [ ] "Analyze" button visible on parsed resumes
- [ ] Button disabled while analysis is in progress
- [ ] Shows loading/progress state during analysis
- [ ] Polls for result until completed or failed

### Score Display
- [ ] Four score cards (ATS, Completeness, Impact, Overall)
- [ ] Scores show as circular gauges or progress bars
- [ ] Color coding: red (0–49), yellow (50–74), green (75–100)
- [ ] Overall score prominently displayed

### Issues List
- [ ] Issues grouped or sortable by severity (high → low)
- [ ] Each issue shows affected section name
- [ ] Clicking an issue scrolls to / highlights the section in editor
- [ ] Severity badges: red (high), yellow (medium), gray (low)

### Suggestion Cards
- [ ] Shows before/after diff clearly
- [ ] "Accept" button applies the suggestion
- [ ] "Dismiss" button hides the suggestion
- [ ] After accepting, card shows "Applied" state
- [ ] Reason text explains why the change was suggested

### Re-Analysis
- [ ] Can re-analyze after making edits
- [ ] New analysis replaces display (old analysis accessible via history — post-MVP)
- [ ] Scores update to reflect improvements
