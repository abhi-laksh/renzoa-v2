---
id: "feature-upload-pdf"
type: "feature"
name: "Upload PDF (resume)"
status: "planned"
priority: "p0"
summary: "Multipart PDF upload to api. Validates size + mime, writes the file to R2, inserts an uploads row, and enqueues a PdfParseJob onto the pdf-parse Cloudflare Queue consumed by pdf-parser-app."
domain: "upload"
owner: "platform"
parent: ""
impact: "Producer for [[feature-resume-parse]]. Failures here mean no resume ever appears in the user's library."
decision: "Use raw Hono routes under /upload/* (not tRPC) for binary multipart. Persist row first as `queued`, then enqueue; on enqueue failure mark `failed_to_enqueue` and 500."
keywords: ["upload", "pdf", "multipart", "r2", "queue-producer"]
updated: "2026-04-26"
tags: ["feature", "upload"]
---

## Overview

`upload-pdf` accepts a user-supplied resume PDF over multipart and turns it into a queued parse job. It is the producer half of the parse pipeline — [[feature-resume-parse]] is the consumer. The request runs on [[api]] under raw Hono (`POST /upload/resume`) because tRPC handles binary poorly.

---

## Problem

Without a reliable upload path there is nothing for [[pdf-parser-app]] to consume, no `uploads` row to track status, and no R2 object to fetch text from. The upload must be atomic-feeling: either the user gets `{ uploadId }` back and the job will eventually run, or they get a clean error.

---

## Goal

- Validate size and mime before touching R2.
- Write to R2 with a deterministic key (`uploads/<userId>/<uploadId>.pdf`).
- Insert an `uploads` row as `queued`.
- Enqueue a `PdfParseJob` via the typed queue producer.
- Return `{ uploadId }` to the client.

---

## Scope

In:
- `POST /upload/resume` Hono route.
- Multipart parsing, mime + size guard.
- R2 write via the R2 adapter.
- Upload row insert.
- `PdfParseJob` enqueue.

Out:
- PDF text extraction (lives in [[feature-resume-parse]]).
- Cover-letter PDF upload (future, same shape).
- Resume listing/get/delete (lives under the `resume` tRPC router).

---

## Parent App

[[api]]

---

## Sub-Features

- Upload validation + R2 write — embedded here.

---

## Tasks

- [[task-validate-multipart-and-mime]]
- [[task-write-to-r2]]
- [[task-insert-upload-row]]
- [[task-enqueue-pdf-parse-job]]

---

## Code / File References

- [[apps/api/src/features/upload/router.ts]] — Hono route handler.
- [[apps/api/src/features/upload/service.ts]] — `handleResumeUpload`.
- [[apps/api/src/features/upload/repository.ts]] — `insertUpload`, `markFailedToEnqueue`.
- [[apps/api/src/features/upload/schema.ts]] — Zod for query/body, `Upload` type.
- [[apps/api/src/adapters/r2.ts]] — `putUpload(userId, uploadId, bytes)`.
- [[apps/api/src/queue/producer.ts]] — `enqueuePdfParse(msg)`.
- [[apps/api/src/queue/schema.ts]] — `PdfParseJob` Zod (shared with [[pdf-parser-app]] via [[apps/pdf-parser/src/schema/queue-message.ts]]).
- [[apps/api/src/db/schema.ts]] — `uploads` table.

---

## Dependencies

- [[api]], [[api-arch]]
- [[feature-g-auth]] — auth required.
- Consumer: [[feature-resume-parse]].
- Tools: [[tool-hono]], [[tool-hono-zod-validator]], [[tool-zod]], [[tool-cf-r2]], [[tool-cf-queues]], [[tool-drizzle-orm]], [[tool-cf-d1-db]], [[tool-nanoid]].

---

## Done Criteria

- Valid PDF up to `MAX_UPLOAD_BYTES` returns `{ uploadId }` with HTTP 200.
- R2 object exists at `uploads/<userId>/<uploadId>.pdf`.
- `uploads` row exists with `status='queued'`.
- A `PdfParseJob` matching `[[apps/pdf-parser/src/schema/queue-message.ts]]` is enqueued.
- Oversize / wrong-mime requests rejected before any R2 write.
- Tests [[test-upload-pdf-happy-path]], [[test-upload-pdf-rejects-oversize]], [[test-upload-pdf-enqueues-job]] pass.

---

## Web Surface

Surfaced via the reusable file uploader in [[web]]. Used by both resume upload (today) and cover-letter upload (future).

- Routes: invoked from [[apps/web/app/(protected)/resumes/new/page.tsx]] and (future) `cover-letters/new/page.tsx`.
- Components:
  - [[apps/web/components/shared/file-uploader/]] — generic drag-drop / picker; size + mime guard client-side before POST.
  - [[apps/web/features/resumes/components/ResumeUploader.tsx]] — orchestrates the upload + polling for resumes.
- Hooks: [[apps/web/hooks/useUpload.ts]] — multipart POST with progress + `AbortController`; updates [[apps/web/lib/stores/upload.ts]].
- Network: raw `POST /upload/resume` (multipart) — bypasses tRPC. Endpoint: [[apps/api/src/features/upload/router.ts]].
- After success: returns `{ uploadId }`; web hands off to `useResumeStatus(uploadId)` (see [[feature-resume-parse]] web surface).
- Forms: client-side mime/size guard mirrors [[apps/api/src/features/upload/schema.ts]] — re-import the Zod schema where possible.
- Tests: [[test-upload-and-poll]].

## Notes

- **Adapter pattern** wraps R2 — service never touches `env.R2_BUCKET` directly. See [[api-arch]].
- Order: insert row → R2 write → enqueue. On enqueue failure, mark row `failed_to_enqueue` and return 500. R2 object is left in place (cleanup via TTL/lifecycle is fine).
- `uploadId` is [[tool-nanoid]]-generated server-side; the same id is the dedupe/idempotency key for [[feature-resume-parse]].
- Do not stream multipart to R2 in chunks — Cloudflare Workers + R2 multipart story is awkward; rely on `MAX_UPLOAD_BYTES` cap.
