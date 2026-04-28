---
id: "feature-tailor-resume"
type: "feature"
name: "Tailor Resume (JD-targeted)"
status: "planned"
priority: "p0"
summary: "Synchronous tRPC procedure that takes a stored Resume + a Job Description and returns a tailored Resume JSON. Selects a TailorStrategy (ats-keyword, narrative, concise) and validates AI output against the canonical Resume Zod schema."
domain: "resume"
owner: "platform"
parent: ""
impact: "User-facing differentiator. Drives perceived product value. Gated on a parsed Resume existing ([[feature-resume-parse]]) and a Job ([[feature-jobs]])."
decision: "Run synchronously on the API app inside the Cloudflare Workers CPU budget; pick prompt by strategy registry, never branch in the service."
keywords: ["tailor", "resume", "ai-sdk", "strategy", "trpc"]
updated: "2026-04-26"
tags: ["feature", "resume", "ai"]
---

## Overview

`tailor-resume` is a tRPC mutation `tailor.resume({ resumeId, jobId, strategy })`. It loads the stored Resume and Job from D1, selects a `TailorStrategy` from the registry, calls the AI SDK adapter with the strategy's prompt + canonical Resume schema, validates output, and persists a tailored Resume row linked to the source resume + job.

---

## Problem

A single resume rarely matches every JD. Manual tailoring is slow and inconsistent. Without a strategy registry, prompt variants would litter the service with switch statements and become impossible to test or extend.

---

## Goal

- Tailor a stored Resume against a stored JD with a selectable style.
- Always return a Resume that conforms to the canonical schema.
- Make adding a new tailoring style mean "add a file, register it" — no service edits.

---

## Scope

In:
- `tailor.resume` tRPC procedure on [[api]].
- `TailorStrategy` registry: `ats-keyword`, `narrative`, `concise`.
- AI SDK call via the AI adapter (`generateObject` with the canonical Resume Zod schema).
- Persistence as a new `tailored_resumes` row.

Out:
- Cover letters ([[feature-tailor-cover-letter]]).
- Resume parsing ([[feature-resume-parse]]).
- Job creation ([[feature-jobs]]).

---

## Parent App

[[api]]

---

## Sub-Features

- `TailorStrategy` registry and three initial strategies.

---

## Tasks

- [[task-accept-jd-input]]
- [[task-select-prompt-strategy]]
- [[task-call-ai-sdk]]
- [[task-apply-tailor-edits-with-builder]]
- [[task-validate-and-persist-tailored]]

---

## Code / File References

- [[apps/api/src/features/resume/router.ts]] — adds `tailor.resume` to `tailor` tRPC router.
- [[apps/api/src/features/resume/service.ts]] — `tailorResume(ctx, input)`.
- [[apps/api/src/features/resume/repository.ts]] — `getById`, `insertTailored`.
- [[apps/api/src/features/resume/schema.ts]] — canonical Resume Zod schema (shared with [[pdf-parser-app]]).
- [[apps/api/src/features/resume/strategies/index.ts]] — `TailorStrategy` interface + registry.
- [[apps/api/src/features/resume/builder.ts]] — `ResumeBuilder` seeded from the base Resume; applies Strategy-produced edits and validates on `.build()`. Same module re-exported across [[api]] and [[pdf-parser-app]] via the shared resume package.
- [[apps/api/src/features/resume/strategies/ats-keyword.ts]]
- [[apps/api/src/features/resume/strategies/narrative.ts]]
- [[apps/api/src/features/resume/strategies/concise.ts]]
- [[apps/api/src/adapters/ai.ts]] — AI SDK adapter.
- [[apps/api/src/features/jobs/repository.ts]] — `getJobById`.

---

## Dependencies

- [[api]], [[api-arch]]
- [[feature-g-auth]] — auth.
- [[feature-resume-parse]] — produces the source Resume JSON.
- [[feature-jobs]] — provides the JD.
- Tools: [[tool-trpc]], [[tool-zod]], [[tool-ai-sdk]], [[tool-drizzle-orm]], [[tool-cf-d1-db]].

---

## Done Criteria

- Given a valid `(resumeId, jobId, strategy)`, returns tailored Resume JSON conforming to the canonical schema.
- A `tailored_resumes` row is persisted with FKs to source resume + job + strategy key.
- Unknown strategy key → typed `BAD_REQUEST` error.
- Invalid AI output → one retry with stricter prompt, then typed `INTERNAL_SERVER_ERROR`.
- Tests [[test-tailor-resume-happy-path]], [[test-tailor-resume-strategy-switch]] pass.

---

## Web Surface

Editor + tailor flow surfaced in [[web]] under the resume domain.

- Routes:
  - [[apps/web/app/(protected)/resumes/[id]/edit/page.tsx]] — contenteditable editor + autosave + react-pdf preview.
  - [[apps/web/app/(protected)/resumes/[id]/tailor/page.tsx]] — pick a job + strategy, run tailor.
  - [[apps/web/app/(protected)/resumes/[id]/page.tsx]] — read-only detail with tabs.
- Components:
  - [[apps/web/features/resumes/components/ResumeEditor.tsx]] — contenteditable wrapper; uses [[apps/web/hooks/useContentEditable.ts]] + [[apps/web/lib/contenteditable/sanitiser.ts]] (see [[ec-contenteditable-paste]]) + [[apps/web/lib/contenteditable/patch.ts]].
  - [[apps/web/features/resumes/components/ResumePreview.tsx]] — react-pdf `<PDFViewer>`; see [[tool-react-pdf]] and [[apps/web/lib/pdf/templates/ResumePdf.tsx]].
  - [[apps/web/features/resumes/components/ResumeDownloadButton.tsx]] — react-pdf download.
  - [[apps/web/features/resumes/components/TailorDialog.tsx]] — picks `(jobId, strategy)`, calls `tailor.resume`.
- Forms: `TailorPromptForm` ([[apps/web/features/resumes/lib/tailor-prompt.schema.ts]]) → `tailor.resume` on [[apps/api/src/features/resume/router.ts]].
- Stores: [[apps/web/lib/stores/editor.ts]] (draft + dirty flag); autosave via [[apps/web/hooks/useAutosave.ts]].
- tRPC procedures consumed: `resume.get`, `resume.update`, `tailor.resume` — on [[apps/api/src/features/resume/router.ts]].
- Tests: [[test-contenteditable-autosave]].

## Notes

- **Strategy pattern**: registry of prompt builders. Same idea as `ParsingStrategy` in [[pdf-parser-arch]].
- **Builder pattern**: `TailorStrategy` produces an *edit set* (patch list); the service seeds a `ResumeBuilder` ([[apps/api/src/features/resume/builder.ts]]) from the base Resume, applies each edit through the builder's setters, and `.build()` runs canonical Zod validation. Builder + Strategy split is load-bearing: Strategy decides *what* to change; Builder enforces *how* to construct safely. A single broken edit cannot poison the output — see [[ec-tailor-edit-violates-schema]] (per-edit try/catch with fallback to base value).
- **Adapter pattern**: AI SDK behind [[apps/api/src/adapters/ai.ts]]; service never imports `ai`.
- Run synchronously — Cloudflare Workers CPU budget is enough for typical tailorings; consider streaming responses later for very long output.
- Keep JD input bounded; see [[ec-very-long-jd]].
- Treat JD as untrusted input; see [[ec-prompt-injection-in-jd]].
