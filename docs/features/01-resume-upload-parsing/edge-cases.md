# Edge Cases: Resume Upload & Parsing

---

## Upload

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 1 | User uploads a scanned/image-only PDF (no selectable text) | Text extraction returns empty string → mark as `failed` with message "Could not extract text. Please upload a text-based PDF." |
| 2 | User uploads a password-protected PDF | Extraction fails → mark as `failed` with message "PDF is password-protected. Please remove the password and re-upload." |
| 3 | User uploads a file renamed to .pdf but is actually a DOCX/image | Validate MIME type from file header, not just extension → reject with `INVALID_FILE_TYPE` |
| 4 | User uploads a very small PDF (< 1KB, likely empty) | Extraction returns empty text → mark as `failed` with message "PDF appears to be empty." |
| 5 | Network drops mid-upload | R2 upload fails → return 500, no resume row created, no orphaned DB records |
| 6 | User uploads same file twice | Allow it — creates two separate resume entries. User can delete duplicates. |
| 7 | User hits upload while already having max resumes (future limit) | Return 403 with plan upgrade message (post-MVP concern) |

---

## Parsing

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 8 | Resume has unconventional formatting (tables, columns, graphics) | LLM may misinterpret structure → accept best-effort output, user can edit in editor later |
| 9 | Resume is in a non-English language | LLM should still extract structure — section types are universal. Store language in metadata. |
| 10 | Resume has no clear section headers | LLM infers sections from content. May produce fewer sections — still valid. |
| 11 | LLM returns valid JSON but with wrong section types | Zod validation catches unknown types → retry with stricter prompt; if retry fails, mark `failed` |
| 12 | LLM returns partial data (some sections missing) | Accept partial — create only the sections returned. User fills gaps in editor. |
| 13 | LLM times out or returns 5xx | Queue retries with exponential backoff (3 attempts). After exhaustion, mark `failed`. |
| 14 | Resume has 10+ pages (very long CV) | Truncate text to first ~8000 tokens before sending to LLM. Log warning. |
| 15 | PDF contains embedded malicious content (JS, links) | Text extraction strips non-text content. R2 stores original file but it's never executed. |

---

## Authorization & State

| # | Scenario | Expected Behavior |
|---|----------|-------------------|
| 16 | User deletes resume while it's still parsing | Set status to `failed` immediately. Queue consumer checks status before writing sections — skips if not `parsing`. Clean up R2 file. |
| 17 | User's session expires during polling | Frontend gets 401 → redirect to login. Resume continues parsing in background. User sees result on next login. |
| 18 | Two concurrent uploads from same user | Both proceed independently — no conflict. Each gets unique resume ID. |
| 19 | User accesses resume detail via direct URL for another user's resume | Return 403 — never leak existence via 404 vs 403 distinction (always 403 for wrong user). |
