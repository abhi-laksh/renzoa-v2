---
id: "task-assemble-with-resume-builder"
type: "task"
name: "Assemble structured AI output via ResumeBuilder"
status: "planned"
priority: "p0"
summary: "Define `ResumeBuilder` with per-section setters, accumulate AI-structured output incrementally, and run full canonical Zod validation on `.build()` (or `.buildPartial()` for the degraded path)."
assigned_to: ""
est: "1d"
breaking_change: false
decision: "Builder is the single canonical assembly point for Resume JSON across [[api]] and [[pdf-parser-app]]. [[pdf-parser-app]] owns the implementation; [[api]] re-exports via the shared resume package."
keywords: ["builder", "resume", "zod", "assembly"]
updated: "2026-04-26"
tags: ["task", "resume-parse"]
---

## Overview

Introduce a `ResumeBuilder` class in [[apps/pdf-parser/src/features/resume/builder.ts]] that the pipeline uses to assemble the canonical Resume JSON from AI-structured chunks. AI may return sections separately or in chunks; the builder accumulates state per section, then performs a single full Zod parse against the canonical schema on `.build()`.

---

## Why

[[task-structure-with-ai-sdk]] currently assumes one-shot `generateObject` returning a complete `ResumeJson`. In practice AI may return only some sections, may return them across multiple calls, or may emit a near-valid shape that needs final assembly. Without a builder we have to either fail the whole job on partial output or scatter assembly logic through the pipeline. A builder centralises the assembly contract, makes partial degradation explicit (`.buildPartial()`), and gives [[feature-tailor-resume]] and [[feature-linkedin-sync]] the same assembly primitive — so canonical Resume JSON cannot drift between ingestion sources.

---

## Parent Feature

[[feature-resume-parse]]

---

## Implementation Plan

1. Create [[apps/pdf-parser/src/features/resume/builder.ts]] exporting class `ResumeBuilder`.
2. Internal state: a partial `ResumeJson` shape keyed by section.
3. Setters / adders:
   - `setBasics(basics)` — full replace.
   - `addWork(entry)`, `addEducation(entry)`, `addProject(entry)`, `addCertification(entry)`, `addLanguage(entry)`, `addSkill(entry | entries)` — append, dedupe by stable key.
4. Validation:
   - `.build(): ResumeJson` — runs `ResumeJson.parse(state)` against [[apps/api/src/features/resume/schema.ts]]; throws on failure (strict path used by [[task-validate-resume-zod]]).
   - `.buildPartial(): ResumeJson` — runs a relaxed parse that allows missing optional sections; tags output `parseStatus: "partial"`. Used by the degraded path in [[ec-builder-partial-build]].
5. Re-export via the shared resume package so [[apps/api/src/features/resume/builder.ts]] is just a re-export — single source of truth.
6. Wire into [[apps/pdf-parser/src/pipeline/run.ts]] between `aiAdapter.structureResume(...)` and the repository write: AI output → builder setters → `.build()` → repo upsert.

---

## Subtasks

None.

---

## Files to Change

- [[apps/pdf-parser/src/features/resume/builder.ts]] (new)
- [[apps/api/src/features/resume/builder.ts]] (new — re-export)
- [[apps/pdf-parser/src/pipeline/run.ts]]
- [[apps/api/src/features/resume/schema.ts]] — may need `parseStatus: z.enum(['complete','partial']).default('complete')` if not already present.

---

## Code References

- [[apps/pdf-parser/src/features/resume/builder.ts]]
- [[apps/api/src/features/resume/schema.ts]]
- [[apps/pdf-parser/src/pipeline/run.ts]]

---

## Related Tests

- [[test-resume-builder-assembles-from-ai-chunks]]
- [[test-resume-parse-happy-path]]

---

## Blockers

[[task-structure-with-ai-sdk]]

---

## Done Criteria

- `ResumeBuilder` exists with setters for all canonical sections.
- `.build()` returns a fully Zod-valid `ResumeJson`; throws on missing required fields.
- `.buildPartial()` returns a `ResumeJson` flagged `parseStatus: "partial"` when only some sections are present.
- Pipeline assembles AI output via the builder rather than passing the raw AI return straight to the repo.
- Same module re-exported from [[apps/api/src/features/resume/builder.ts]] — verified by import-graph check.
- [[test-resume-builder-assembles-from-ai-chunks]] passes.

---

## Notes

Sibling task: [[task-structure-with-ai-sdk]] (produces the chunks the builder consumes). Cross-feature consumers of the same builder: [[task-apply-tailor-edits-with-builder]] ([[feature-tailor-resume]]) and [[task-normalise-via-resume-builder]] ([[feature-linkedin-sync]]).
