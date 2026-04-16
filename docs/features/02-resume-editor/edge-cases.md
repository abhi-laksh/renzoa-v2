# Edge Cases: Resume Editor

---

## Editing

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 1 | User edits a field and immediately navigates away | Trigger save on blur/navigation. If unsaved changes exist, show "You have unsaved changes" browser prompt. |
| 2 | Two browser tabs editing the same resume | Last write wins. No real-time collab needed for MVP (single-user product). |
| 3 | User clears all text from a required field (e.g., company name) | Show inline validation error. Don't save empty required fields — keep last valid value. |
| 4 | User pastes very long text into a bullet point | Truncate at 500 chars with warning. LLM-generated content may be long. |
| 5 | Auto-save fires but network is offline | Show "Offline — changes will save when reconnected." Queue the mutation and retry on reconnect. |
| 6 | User rapidly edits multiple sections | Each section debounces independently. Concurrent PATCH requests to different sections are safe. |
| 7 | User tries to add a section type that already exists (singleton) | Button/option is hidden. If they somehow trigger it, API returns 400 `DUPLICATE_SECTION`. |

---

## Reordering

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 8 | User drags section but drops in same position | No API call — detect no-op on client. |
| 9 | Reorder API fails after UI already shows new order | Revert UI to previous order. Show error toast. |
| 10 | User on mobile (no drag support) | Show up/down arrow buttons as fallback for reordering. |

---

## Deletion

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 11 | User deletes the only remaining section | Allow it — resume can have zero sections. Show empty state with "Add a section" prompt. |
| 12 | User deletes personal_info section | Allow it — they can re-add it. Warn that it's recommended for a complete resume. |
| 13 | User deletes a section then immediately clicks undo | Undo toast available for 30s. Undo re-creates the section with original data (kept in client memory). |

---

## Data Integrity

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 14 | Section data in DB is corrupted (invalid JSON) | API returns section with `data: null` and a `parseError` flag. Editor shows "This section has invalid data — click to reset." |
| 15 | Resume is in `parsing` status when user opens editor | Show read-only skeleton view. Disable editing until status is `parsed`. |
| 16 | Resume is in `failed` status | Show error message with option to re-trigger parsing or edit raw text manually (post-MVP). |
