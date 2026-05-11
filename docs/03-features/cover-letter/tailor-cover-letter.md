---
id: "feature-tailor-cover-letter"
type: "feature"
name: "Tailor Cover Letter"
status: "planned"
priority: "p1"
summary: "tRPC mutation that produces a JD-tailored cover letter from a stored Resume + Job. Uses CoverLetterStrategy registry and AI SDK adapter; output is plain text (Zod-validated for shape)."
domain: "cover-letter"
owner: "platform"
parent: ""
impact: "Companion to [[feature-tailor-resume]]. Same gate: needs a parsed Resume and a Job."
decision: "Use Strategy pattern parallel to TailorStrategy; persist cover letters as standalone rows linked to (resumeId, jobId)."
keywords: ["cover-letter", "tailor", "ai-sdk", "strategy", "trpc"]
updated: "2026-04-26"
tags: ["feature", "cover-letter", "ai"]
---

## Overview

`tailor-cover-letter` is `tailor.coverLetter({ resumeId, jobId, tone? })` on [[api]]. It loads the Resume + Job, selects a `CoverLetterStrategy`, calls the AI adapter, and persists the result as a `cover_letters` row.

---

## Problem

Cover letters are the second most common asked-for artifact after a tailored resume. Without a structured implementation users would copy-prompt into ChatGPT and lose history.

---

## Goal

- Generate a tailored cover letter for any stored Resume + Job.
- Persist with provenance (resumeId, jobId, strategy).
- Same Strategy/Adapter conventions as [[feature-tailor-resume]].

---

## Scope

In:
- `tailor.coverLetter` tRPC procedure.
- `CoverLetterStrategy` registry (initial: `professional`, `enthusiastic`, `concise`).
- Persist `cover_letters` row.

Out:
- PDF rendering (web concern).
- Editing flow (future).

---

## Parent App

[[api]]

---

## Sub-Features

- `CoverLetterStrategy` registry.

---

## Tasks

- [[task-accept-jd-and-resume-id]]
- [[task-run-cover-letter-strategy]]
- [[task-persist-cover-letter]]

---

## Code / File References

- [[apps/api/src/features/cover-letter/router.ts]]
- [[apps/api/src/features/cover-letter/service.ts]]
- [[apps/api/src/features/cover-letter/repository.ts]]
- [[apps/api/src/features/cover-letter/schema.ts]]
- [[apps/api/src/features/cover-letter/strategies/index.ts]]
- [[apps/api/src/features/cover-letter/strategies/professional.ts]]
- [[apps/api/src/features/cover-letter/strategies/enthusiastic.ts]]
- [[apps/api/src/features/cover-letter/strategies/concise.ts]]
- [[apps/api/src/adapters/ai.ts]]
- [[apps/api/src/features/resume/repository.ts]] — `getById` for source resume.
- [[apps/api/src/features/jobs/repository.ts]] — `getJobById`.

---

## Dependencies

- [[api]], [[api-arch]]
- [[feature-g-auth]]
- [[feature-resume-parse]] — supplies Resume JSON.
- [[feature-jobs]] — supplies JD.
- Tools: [[tool-trpc]], [[tool-zod]], [[tool-ai-sdk]], [[tool-drizzle-orm]], [[tool-cf-d1-db]].

---

## Done Criteria

- Returns `{ coverLetterId, body }` for valid input.
- `cover_letters` row persisted with FKs.
- Missing resume → typed `NOT_FOUND` (see [[ec-missing-resume]]).
- Tests pass:
  - [[test-tailor-cover-letter-happy-path]]
  - [[test-tailor-cover-letter-missing-resume]]
  - [[test-tailor-cover-letter-prompt-injection]]
  - [[test-coverletter-list-get-update]]

---

## Web Surface

Editor + generation flow surfaced in [[web]] under the cover-letter domain.

- Routes:
  - [[apps/web/app/(protected)/cover-letters/page.tsx]] — list.
  - [[apps/web/app/(protected)/cover-letters/new/page.tsx]] — pick `(resumeId, jobId, tone)` and generate.
  - [[apps/web/app/(protected)/cover-letters/[id]/page.tsx]] — read-only detail.
  - [[apps/web/app/(protected)/cover-letters/[id]/edit/page.tsx]] — contenteditable editor + react-pdf preview.
- Components:
  - [[apps/web/features/cover-letters/components/CoverLetterCard.tsx]] / [[apps/web/features/cover-letters/components/CoverLetterList.tsx]]
  - [[apps/web/features/cover-letters/components/CoverLetterEditor.tsx]] — contenteditable wrapper.
  - [[apps/web/features/cover-letters/components/CoverLetterPreview.tsx]] — react-pdf preview using [[apps/web/lib/pdf/templates/CoverLetterPdf.tsx]].
  - [[apps/web/features/cover-letters/components/CoverLetterDownloadButton.tsx]]
- Forms: `CoverLetterPromptForm` ([[apps/web/features/cover-letters/lib/cover-letter-prompt.schema.ts]]) → `tailor.coverLetter` on [[apps/api/src/features/cover-letter/router.ts]].
- tRPC procedures consumed: `tailor.coverLetter`, `coverLetter.list`, `coverLetter.get`, `coverLetter.update` — on [[apps/api/src/features/cover-letter/router.ts]].
- Editor sanitiser + autosave shared with [[feature-tailor-resume]] web surface; see [[ec-contenteditable-paste]] and [[test-contenteditable-autosave]].

## Notes

- **Strategy pattern** mirrors [[feature-tailor-resume]].
- **Adapter pattern** wraps AI SDK.
- Treat JD as untrusted; see [[ec-prompt-injection-in-jd-cl]].
