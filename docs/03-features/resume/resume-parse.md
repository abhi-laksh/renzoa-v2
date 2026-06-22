---
id: "feature-resume-parse"
type: "feature"
name: "Resume Parse (PDF → canonical Resume JSON)"
status: "planned"
priority: "p0"
summary: "[[pdf-parser-app]] pipeline that consumes PdfParseJob messages, fetches the PDF from R2, extracts text via pdf-parse, structures it with the AI SDK against a canonical Zod schema, and persists to D1. Idempotent on uploadId."
domain: "resume"
owner: "platform"
parent: ""
impact: "Core of the product. Every downstream feature (tailor-resume, tailor-cover-letter, interview-qa, concept-topics) depends on a parsed Resume row existing."
decision: "Pipeline orchestrates pure functions through adapters; per-source extraction lives behind a ParsingStrategy registry shared with [[feature-linkedin-sync]]; LLM output is always Zod-validated before write."
keywords: ["pdf-parser-app", "pipeline", "pdf-parse", "ai-sdk", "zod", "idempotency"]
updated: "2026-04-26"
tags: ["feature", "resume", "pdf-parser"]
---

## Overview

`resume-parse` is the entire reason [[pdf-parser-app]] exists. A `PdfParseJob` arrives with `{ uploadId, r2Key, userId, source: 'pdf' | 'linkedin', payloadKey? }`. The pipeline marks the upload `processing`, runs the matching `ParsingStrategy`, calls the AI structurer, validates against the canonical Resume Zod schema, and upserts a `resumes` row keyed by `(userId, uploadId)`. Status updates flow back to [[api]] via the `uploads` table.

---

## Problem

Raw PDF text is unstructured. Tailoring, Q&A, and topic extraction need a deterministic, typed shape — the same shape regardless of whether the source was a PDF upload or [[feature-linkedin-sync]]. Without canonicalisation each downstream feature would re-implement parsing.

---

## Goal

- Single pipeline, two source variants (`pdf`, `linkedin`).
- Output validated against the canonical Resume schema before any DB write.
- Idempotent on `uploadId` so queue redelivery is safe.
- Status visible to [[api]] via `uploads.status` and `uploads.error`.

---

## Scope

In:
- Queue handler entry, message validation.
- ParsingStrategy registry (`pdf`, `linkedin`).
- AI structuring adapter call.
- Resume + upload repository writes.
- Retry vs DLQ classification.

Out:
- HTTP endpoints ([[pdf-parser-app]] has none).
- Tailoring (lives in [[feature-tailor-resume]]).
- DLQ-handler dashboard (future).

---

## Parent App

[[pdf-parser-app]]

---

## Sub-Features

- `PdfParsingStrategy` — text extraction.
- `LinkedInParsingStrategy` — payload normalisation (also exercised by [[feature-linkedin-sync]] when routed through the queue).

---

## Tasks

- [[task-consume-pdf-parse-job]]
- [[task-fetch-pdf-from-r2]]
- [[task-extract-text-pdf-parse]]
- [[task-structure-with-ai-sdk]]
- [[task-assemble-with-resume-builder]]
- [[task-validate-resume-zod]]
- [[task-persist-resume-json]]
- [[task-emit-status-update]]

---

## Code / File References

- [[apps/pdf-parser/src/index.ts]] — `queue` handler.
- [[apps/pdf-parser/src/pipeline/run.ts]] — `runPipeline(job, env, ctx)`.
- [[apps/pdf-parser/src/strategies/parsing/index.ts]] — `ParsingStrategy` interface + registry.
- [[apps/pdf-parser/src/strategies/parsing/pdf.ts]] — `PdfParsingStrategy`.
- [[apps/pdf-parser/src/strategies/parsing/linkedin.ts]] — `LinkedInParsingStrategy`.
- [[apps/pdf-parser/src/adapters/r2.ts]], [[apps/pdf-parser/src/adapters/pdf.ts]], [[apps/pdf-parser/src/adapters/ai.ts]].
- [[apps/pdf-parser/src/features/resume/builder.ts]] — `ResumeBuilder` that accumulates AI-structured sections and validates on `.build()` / `.buildPartial()`. Single source of truth, re-exported to [[api]] via the shared resume package.
- [[apps/pdf-parser/src/db/repositories/resume.ts]] — `upsert(userId, uploadId, ResumeJson)`.
- [[apps/pdf-parser/src/db/repositories/upload.ts]] — `markStatus(uploadId, status, error?)`.
- [[apps/pdf-parser/src/schema/queue-message.ts]] — `PdfParseJob` (mirror of [[apps/api/src/queue/schema.ts]]).
- [[apps/api/src/features/resume/schema.ts]] — canonical Resume Zod schema (shared shape; see Notes).

---

## Dependencies

- [[pdf-parser-app]], [[pdf-parser-arch]]
- Producer: [[feature-upload-pdf]]; alternative producer: [[feature-linkedin-sync]] (when routed via queue).
- Shared `ResumeBuilder`: cross-links to [[feature-tailor-resume]] (seeds builder from base Resume + applies edits) and [[feature-linkedin-sync]] (Apify normaliser writes through the same builder for output parity).
- Consumers of the parsed Resume: [[feature-tailor-resume]], [[feature-tailor-cover-letter]], [[feature-interview-qa]], [[feature-concept-topics]].
- Tools: [[tool-cf-queues-pdf-parser]], [[tool-cf-r2-pdf-parser]], [[tool-cf-d1-db-pdf-parser]], [[tool-pdf-parse]], [[tool-ai-sdk-pdf-parser]], [[tool-drizzle-orm]], [[tool-zod]].

---

## Done Criteria

- Happy-path PDF results in a `resumes` row with valid canonical JSON and `uploads.status='parsed'`.
- Re-delivery of the same `PdfParseJob` does not double-write.
- Permanent failures land in DLQ with `uploads.status='failed'` and an error message.
- LLM output that fails Zod validation triggers one retry with a stricter prompt then DLQ.
- Tests [[test-resume-parse-happy-path]], [[test-resume-parse-handles-empty-pdf]], [[test-resume-parse-zod-rejects-invalid-ai-output]] pass.

---

## Web Surface

Surfaced as the upload + status-polling experience in [[web]] under the resumes domain.

- Routes:
  - [[apps/web/app/(protected)/resumes/new/page.tsx]] — upload PDF (or LinkedIn import / blank).
  - [[apps/web/app/(protected)/resumes/page.tsx]] — list with status badges.
- Components:
  - [[apps/web/features/resumes/components/ResumeUploader.tsx]] — wraps file uploader; calls `useUpload` then `useResumeStatus`.
  - [[apps/web/features/resumes/components/ResumeStatusBadge.tsx]] — `pending` / `parsing` / `parsed` / `failed`.
  - [[apps/web/features/resumes/components/ResumeList.tsx]] / [[apps/web/features/resumes/components/ResumeCard.tsx]] — list view.
- Hooks:
  - [[apps/web/hooks/useUpload.ts]] — see [[feature-upload-pdf]].
  - [[apps/web/hooks/useResumeStatus.ts]] — polls until terminal status, with backoff.
- tRPC procedures consumed: `resume.list`, `resume.get`, `resume.getByUploadId`, `resume.status` — all on [[apps/api/src/features/resume/router.ts]]. **Implemented** (api side); web consumers (`ResumeUploader`, `ResumeList`, `useResumeStatus`) are still pending.
- On `parsed`: optimistic insert into `resume.list` cache + redirect to `/resumes/<id>/edit`.
- Tests: [[test-upload-and-poll]].

## Notes

- **Strategy pattern**: `ParsingStrategy` registry. Adding a source means adding a file + register. No switch in the pipeline. See [[pdf-parser-arch]].
- **Builder pattern**: AI output funnels into a `ResumeBuilder` ([[apps/pdf-parser/src/features/resume/builder.ts]]) with per-section setters (`setBasics`, `addWork`, `addEducation`, `addSkill`, ...). `.build()` runs a full Zod parse against the canonical schema; `.buildPartial()` returns a Resume flagged `parseStatus: "partial"` so partial AI failures degrade gracefully ([[ec-builder-partial-build]]). The same builder module is re-exported and reused by [[feature-tailor-resume]] and [[feature-linkedin-sync]] — single source of truth for Resume assembly.
- **Adapter pattern**: pdf-parse, AI SDK, R2 each behind an adapter so the pipeline is trivially mockable.
- **Canonical schema location**: lives in [[apps/api/src/features/resume/schema.ts]] (Zod) and is imported by the PDF parser app. Shared also with [[feature-linkedin-sync]]. Drizzle table in [[apps/api/src/db/schema.ts]].
- **Idempotency**: pipeline checks `uploads.status` before doing expensive work; resume repo uses upsert keyed by `(userId, uploadId)`.
- **CPU**: defensive size check before pdf-parse.
