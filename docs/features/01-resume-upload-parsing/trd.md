# TRD: Resume Upload & Parsing

**Date:** 2026-04-16
**Status:** Draft
**Author:** Renzoa Team
**Priority:** High

---

## 1. Problem Statement

Users need to upload their existing resume (PDF) so the system can extract structured data from it. This is the foundation of the entire product — every downstream feature (editor, analysis, tailoring, export) depends on having a structured resume representation.

---

## 2. Current State

- R2 bucket (`renzoa-files`) is configured but unused
- Cloudflare Queue (`renzoa-queue`) is configured but has no consumer logic
- Auth is fully implemented (Google OAuth + OTP)
- No resume-related tables exist in the DB schema
- No file upload endpoints exist

---

## 3. Implementation Plan

### 3.1 Database Schema

Add tables: `resumes`, `resume_sections`

**resumes**
- `id` (text, PK, nanoid)
- `user_id` (text, FK → users.id)
- `title` (text) — auto-derived from parsed name or filename
- `status` (text) — `uploading | parsing | parsed | failed`
- `source_type` (text) — `upload | linkedin | manual`
- `original_file_key` (text, nullable) — R2 object key
- `original_file_name` (text, nullable)
- `raw_text` (text, nullable) — extracted plain text from PDF
- `created_at` (integer, epoch ms)
- `updated_at` (integer, epoch ms)

**resume_sections**
- `id` (text, PK, nanoid)
- `resume_id` (text, FK → resumes.id)
- `type` (text) — `personal_info | summary | experience | education | skills | projects | certifications | languages | awards`
- `order` (integer) — display order
- `data` (text) — JSON blob, schema varies by type
- `created_at` (integer, epoch ms)
- `updated_at` (integer, epoch ms)

### 3.2 Upload Flow

1. Client sends PDF via multipart form upload
2. API validates file (type, size)
3. Store file in R2, create `resumes` row with status `uploading` → `parsing`
4. Enqueue a parse job on `TASK_QUEUE`
5. Return resume ID + status to client immediately
6. Queue consumer: extract text (pdf-parse), call LLM to structure it, write `resume_sections`, update status to `parsed`

### 3.3 Polling / Status

Client polls `GET /resumes/:id` until status is `parsed` or `failed`. Alternatively, use a short-polling interval (2s) on the resume detail endpoint.

### 3.4 LLM Parsing Strategy

- Extract raw text from PDF using pdf-parse
- Send raw text to LLM with a structured output prompt
- LLM returns JSON matching the section schemas
- Validate LLM output with Zod before persisting
- If LLM fails or returns invalid data, mark resume as `failed` with error details

---

## 4. Files Summary

| Action | File | Change |
| ------ | ---- | ------ |
| Create | `apps/api/src/db/schema.ts` | Add `resumes`, `resume_sections` tables |
| Create | `apps/api/src/resume/resume.route.ts` | Upload + CRUD endpoints |
| Create | `apps/api/src/resume/resume.service.ts` | Upload orchestration, status management |
| Create | `apps/api/src/resume/resume.repository.ts` | DB queries for resumes + sections |
| Create | `apps/api/src/resume/resume.schema.ts` | Zod schemas for request/response |
| Create | `apps/api/src/resume/resume.dto.ts` | TypeScript types |
| Create | `apps/api/src/resume/resume.validator.ts` | Request validation middleware |
| Create | `apps/api/src/lib/storage/r2.ts` | R2 upload/download helpers |
| Create | `apps/api/src/lib/parser/pdf-parser.ts` | PDF text extraction |
| Create | `apps/api/src/lib/parser/llm-structurer.ts` | LLM prompt + response parsing |
| Create | `apps/api/src/queue/consumer.ts` | Queue consumer dispatch logic |
| Create | `apps/api/src/queue/handlers/parse-resume.ts` | Parse job handler |
| Modify | `apps/api/src/index.ts` | Register resume routes + queue consumer |
| Create | `apps/api/migrations/0002_add_resumes.sql` | Migration file |

---

## 6. Implementation Order

1. DB schema + migration (resumes, resume_sections)
2. R2 storage helpers (upload, download, delete)
3. Resume CRUD routes (create stub, get, list, delete)
4. File upload endpoint with R2 storage
5. PDF text extraction utility
6. LLM structuring utility
7. Queue consumer + parse-resume handler
8. Wire up full flow: upload → queue → parse → structured data
9. Frontend: upload UI + polling

---

## 7. Verification Checklist

- [ ] Upload a PDF → file stored in R2, resume row created with status `parsing`
- [ ] Queue consumer picks up job and extracts text
- [ ] LLM structures the raw text into valid sections
- [ ] Resume status transitions: `uploading → parsing → parsed`
- [ ] `GET /resumes/:id` returns full resume with sections when parsed
- [ ] `GET /resumes` returns list of user's resumes
- [ ] Invalid file types rejected (non-PDF)
- [ ] Files over 5MB rejected
- [ ] Unauthenticated requests return 401
- [ ] User A cannot access User B's resumes
- [ ] Failed parsing sets status to `failed` with error message
- [ ] Queue retries on transient LLM failures

---

## 8. Risks & Mitigations

| Risk | Impact | Mitigation |
| ---- | ------ | ---------- |
| LLM returns malformed structured data | Resume sections missing or corrupted | Validate LLM output with Zod schemas; retry once; fallback to raw text display |
| PDF text extraction fails (scanned/image PDFs) | No text to parse | Detect empty extraction, inform user to upload text-based PDF; future: OCR support |
| Large PDFs slow down queue processing | User waits too long | Cap file size at 5MB; set queue timeout; show progress indicator |
| LLM API rate limits / downtime | Parsing jobs stuck | Implement exponential backoff; queue retry with dead-letter after 3 attempts |
| R2 upload failures | File lost | Return error immediately; don't create resume row until upload confirmed |

---

## 9. References

- [Cloudflare R2 Docs](https://developers.cloudflare.com/r2/)
- [Cloudflare Queues Docs](https://developers.cloudflare.com/queues/)
- [pdf-parse npm](https://www.npmjs.com/package/pdf-parse)
- docs/IDEA.md — MVP: "Resume upload" + "Parse resume → structured data"
