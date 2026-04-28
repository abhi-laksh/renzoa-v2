---
id: "ec-builder-partial-build"
type: "edge-case"
name: "ResumeBuilder receives only some sections"
status: "open"
summary: "AI returns a subset of canonical sections (e.g. basics + work but no education or skills). Builder must produce a usable Resume flagged `parseStatus: \"partial\"` rather than fail the whole job."
keywords: ["builder", "partial", "ai-sdk", "degraded"]
updated: "2026-04-26"
tags: ["edge-case", "resume-parse"]
---

## Overview

A degraded path for `ResumeBuilder`: when AI structuring fails to return some sections, we still want to persist what was successfully extracted rather than DLQ the entire upload. The builder exposes `.buildPartial()` for this path; the service decides whether to persist partial or hard-fail based on which sections are missing.

---

## Scenario

- AI structuring call returns `{ basics, work }` only — `education`, `skills`, `projects`, etc. absent.
- AI returns multiple chunks and a later chunk fails (rate limit, schema mismatch, transient timeout) so the builder is left with only the successful chunks.
- LinkedIn payload is sparse (private-ish profile) and the normaliser only fills basics.

---

## Why It Happens

LLM output is non-deterministic. Multi-call structuring patterns are inherently partial-failure-tolerant. LinkedIn profiles vary widely.

---

## Expected Behavior

- `.build()` (strict) throws if required canonical fields are missing — used when the service requires a complete Resume.
- `.buildPartial()` runs a relaxed Zod parse (optional sections allowed empty) and returns a `ResumeJson` with `parseStatus: "partial"`.
- Service in [[apps/pdf-parser/src/pipeline/run.ts]] decides per policy: if `basics` present and at least one of `work | education` present, call `.buildPartial()` and persist with `uploads.status = 'parsed_partial'`. Otherwise hard-fail to DLQ.

---

## Failure Behavior

If unhandled: every partial AI return DLQs the upload. User sees a hard failure for what is recoverable data. Operator burden balloons.

---

## Impacted Feature

[[feature-resume-parse]]

---

## Impacted Code / Files

- [[apps/pdf-parser/src/features/resume/builder.ts]] — `.build()` vs `.buildPartial()` paths.
- [[apps/pdf-parser/src/pipeline/run.ts]] — partial-vs-fail policy.
- [[apps/api/src/features/resume/schema.ts]] — `parseStatus` field.

---

## Test Coverage

[[test-resume-builder-assembles-from-ai-chunks]] — covers strict assembly; should be extended (or paired with) a `buildPartial` case.

---

## Mitigation / Handling

- Builder exposes both `.build()` (strict) and `.buildPartial()` (relaxed + flagged).
- Pipeline policy: minimum viable Resume = `basics + (work | education)`. Below that → DLQ.
- `parseStatus: "partial"` surfaced to [[web]] so the user can re-upload or hand-edit.

---

## Notes

Related task: [[task-assemble-with-resume-builder]]. Telemetry: emit a counter per missing section for prompt-tuning.
