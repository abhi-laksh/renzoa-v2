---
id: "test-upload-and-poll"
type: "test"
name: "Upload PDF + poll resume status (Vitest browser)"
status: "draft"
test_type: "integration"
summary: "Browser-mode test exercising the resume upload path: file picked → multipart POST to /upload/resume (mocked) → uploadId returned → useResumeStatus polls trpc.resume.status until parsed → optimistic insert into resume.list cache → redirect to editor."
keywords: ["upload", "poll", "resume-status", "vitest-browser", "multipart"]
updated: "2026-04-27"
tags: ["test", "web-ui", "upload"]
---

## Overview

Verifies the full client-side upload + status-poll loop: the user drops a PDF, the multipart POST returns `{ uploadId }`, the polling hook flips the UI through pending → parsing → parsed, and the user is redirected to the editor with the new resume in the cache.

---

## What Is Being Tested

- [[apps/web/components/shared/file-uploader/]] — accepts file, fires `useUpload`.
- [[apps/web/hooks/useUpload.ts]] — multipart POST with `AbortController` + progress.
- [[apps/web/hooks/useResumeStatus.ts]] — polling with backoff.
- [[apps/web/features/resumes/components/ResumeUploader.tsx]] — orchestrates both.
- React Query cache invalidation / optimistic insert into `resume.list`.
- Redirect to `/resumes/[id]/edit` on parsed.

---

## Test Cases

- **Happy path:** drop a PDF (Blob fixture) → `/upload/resume` mock returns `{ uploadId: 'u1' }` → `resume.status` mock returns `pending` then `parsing` then `parsed` over three polls → redirect fires; `resume.list` cache contains the new entry.
- **Upload rejected (oversize):** mocked `/upload/resume` returns 413 → toast; no polling started.
- **Upload rejected (wrong mime):** the uploader rejects client-side before POST; toast; no network call.
- **Cancel mid-upload:** trigger `AbortController.abort()` → `useUploadStore` removes the entry; no polling.
- **Polling timeout / failed status:** `resume.status` returns `failed` → uploader shows error state; no redirect.

---

## Pass Criteria

- Exactly one POST per upload.
- `resume.status` called at the configured cadence (with backoff between attempts).
- Polling stops on terminal status (`parsed` / `failed`).
- On `parsed`, `router.replace('/resumes/<uploadId>/edit')` called once.
- `resume.list` cache reflects the new resume without a manual refetch.

---

## Failure Criteria

- Polling continues after terminal status → infinite request loop in prod.
- Multiple POSTs per upload → duplicate R2 objects + duplicate jobs (covered server-side by [[ec-duplicate-upload-idempotency]] but client should not provoke).
- Cache not updated → user sees an empty list after upload.

---

## Setup / Preconditions

- Mock the global `fetch` for `/upload/*` URLs.
- Mock the tRPC link for `resume.status` with a state machine driven by the test.
- Provide a small valid PDF Blob fixture (`new File([bytes], 'r.pdf', { type: 'application/pdf' })`).
- Mock `next/navigation` `useRouter`.

---

## How to Run

```
pnpm --filter web test --run apps/web/features/resumes/components/ResumeUploader.test.tsx
```

---

## Related Code

- [[apps/web/features/resumes/components/ResumeUploader.tsx]]
- [[apps/web/hooks/useUpload.ts]]
- [[apps/web/hooks/useResumeStatus.ts]]
- [[apps/web/components/shared/file-uploader/]]
- [[feature-upload-pdf]] · [[feature-resume-parse]]

---

## Related Task

n/a — feature-level test for the [[feature-upload-pdf]] + [[feature-resume-parse]] web surface.

---

## Notes

- Polling cadence is 2s with exponential backoff up to 10s; cap at 60 attempts (~5 min) before treating as failed.
- The test does **not** exercise the api or the pdf-parser — those have their own tests upstream.
