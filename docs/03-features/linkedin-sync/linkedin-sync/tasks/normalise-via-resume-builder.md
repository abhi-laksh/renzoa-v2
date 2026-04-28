---
id: "task-normalise-via-resume-builder"
type: "task"
name: "Normalise Apify payload via shared ResumeBuilder"
status: "planned"
priority: "p1"
summary: "Walk the Apify HarvestAPI response and push fields into the shared `ResumeBuilder` (same module used by [[feature-resume-parse]] and [[feature-tailor-resume]]). `.build()` enforces canonical Zod validation so LinkedIn output is byte-identical to the PDF path."
assigned_to: ""
est: "0.5d"
breaking_change: false
decision: "Builder is the assembly mechanism; the field-mapping function from [[task-normalise-to-resume-schema]] supplies which Apify field maps to which builder setter. The two tasks chain — mapping is a pure function, builder is the assembly + validation primitive."
keywords: ["builder", "linkedin", "apify", "normalise", "resume"]
updated: "2026-04-26"
tags: ["task", "linkedin-sync"]
---

## Overview

Replace the direct Apify-to-ResumeJson mapping path with one that goes through the shared `ResumeBuilder`. The Apify normaliser walks the HarvestAPI response and calls `builder.setBasics(...)`, `builder.addWork(...)`, `builder.addEducation(...)`, etc. for every relevant field. `.build()` runs the canonical Zod parse so LinkedIn-sourced Resume JSON is identical in shape to PDF-sourced output produced by [[task-assemble-with-resume-builder]].

---

## Why

[[feature-linkedin-sync]] and [[feature-resume-parse]] must produce identical canonical Resume JSON or downstream features ([[feature-tailor-resume]], [[feature-interview-qa]], [[feature-concept-topics]], [[feature-tailor-cover-letter]]) develop source-specific bugs. Routing both ingestion paths through the same builder makes drift impossible: there is one validation step, one schema, one assembly module.

---

## Parent Feature

[[feature-linkedin-sync]]

---

## Implementation Plan

1. In [[apps/api/src/features/linkedin-sync/service.ts]], replace the direct `LinkedInParsingStrategy.normalise(rawPayload) → ResumeJson` call with a builder-mediated path:
   1. `const builder = new ResumeBuilder()`.
   2. Use the field-mapping function landed in [[task-normalise-to-resume-schema]] to walk the Apify payload and call the matching builder setters for each field.
   3. `const resume = builder.build()` — full canonical Zod parse against [[apps/api/src/features/resume/schema.ts]].
2. Update [[apps/pdf-parser/src/strategies/parsing/linkedin.ts]] to expose its mapping as a pure `(rawPayload, builder) => void` function rather than building the object itself, so the same code path runs in [[api]] (direct sync) and [[pdf-parser-app]] (queued).
3. Builder import: [[apps/api/src/features/resume/builder.ts]] (re-export of [[apps/pdf-parser/src/features/resume/builder.ts]]).

---

## Subtasks

None.

---

## Files to Change

- [[apps/api/src/features/linkedin-sync/service.ts]]
- [[apps/pdf-parser/src/strategies/parsing/linkedin.ts]]
- [[apps/api/src/features/resume/builder.ts]] (depends on [[task-assemble-with-resume-builder]])

---

## Code References

- [[apps/api/src/features/linkedin-sync/service.ts]]
- [[apps/pdf-parser/src/strategies/parsing/linkedin.ts]]
- [[apps/api/src/features/resume/builder.ts]]
- [[apps/api/src/features/resume/schema.ts]]

---

## Related Tests

- [[test-linkedin-sync-happy-path]]

---

## Blockers

- [[task-assemble-with-resume-builder]]
- [[task-normalise-to-resume-schema]] — provides the field-mapping function this task assembles with.

---

## Done Criteria

- LinkedIn ingestion produces canonical `ResumeJson` via `ResumeBuilder.build()`.
- Same builder module is used in both [[api]] (direct sync) and [[pdf-parser-app]] (queued path).
- LinkedIn output for a fixture profile matches the equivalent PDF output for the same person under deep-equal — proves zero drift between ingestion paths.

---

## Notes

This task **chains** with [[task-normalise-to-resume-schema]] rather than replacing it. The chained relationship: that task lands the pure Apify-field → builder-setter mapping; this task wires the mapping through `ResumeBuilder` so assembly + validation happen in one canonical place. Neither task is cancelled. See [[feature-linkedin-sync]] Notes for the full rationale.
