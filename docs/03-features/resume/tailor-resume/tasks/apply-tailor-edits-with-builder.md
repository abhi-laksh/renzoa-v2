---
id: "task-apply-tailor-edits-with-builder"
type: "task"
name: "Apply tailor Strategy edits via ResumeBuilder"
status: "planned"
priority: "p0"
summary: "Seed a `ResumeBuilder` from the stored base Resume, apply the patch list produced by the selected `TailorStrategy`, and `.build()` to return a fully Zod-validated tailored Resume. Per-edit try/catch falls back to base values on schema violation."
assigned_to: ""
est: "1d"
breaking_change: false
decision: "Strategy decides *what* to change (emits patch list); Builder enforces *how* to construct safely. Service never mutates the base Resume in-place."
keywords: ["builder", "strategy", "tailor", "zod"]
updated: "2026-04-26"
tags: ["task", "tailor-resume"]
---

## Overview

`tailor.resume` currently calls the AI adapter and persists the returned object. This task introduces a `ResumeBuilder`-mediated assembly path: load the base Resume, seed the builder, run the `TailorStrategy` to produce an edit set (patch list of section-level changes), apply each edit through the builder's setters, and `.build()` to validate and return.

---

## Why

Without a builder, a single bad edit (invalid date, wrong enum, oversized field) corrupts the entire tailored output and we either persist garbage or fail the whole call. With the builder + per-edit try/catch we degrade per-section: bad edits fall back to the base Resume value and are logged as telemetry ([[ec-tailor-edit-violates-schema]]). Builder also pins the canonical schema as the contract regardless of which `TailorStrategy` ran.

---

## Parent Feature

[[feature-tailor-resume]]

---

## Implementation Plan

1. In [[apps/api/src/features/resume/service.ts]] `tailorResume(ctx, input)`:
   1. Load base `Resume` via [[apps/api/src/features/resume/repository.ts]] `getById`.
   2. Construct `ResumeBuilder` and seed every section from the base (`builder.setBasics(base.basics); base.work.forEach(builder.addWork); ...`).
   3. Select `TailorStrategy` from the registry, call `strategy.produceEdits({ base, jd })` — strategy returns `Edit[]` (typed patch list, e.g. `{ op: 'replaceWork', index, value } | { op: 'rewriteSummary', value } | ...`).
   4. For each edit: `try { applyEdit(builder, edit) } catch (err) { telemetry.warn('tailor.edit_rejected', { op: edit.op, err }); /* leave base value in builder */ }`.
   5. `const tailored = builder.build()` — runs full canonical Zod parse against [[apps/api/src/features/resume/schema.ts]].
2. Persist via existing [[task-validate-and-persist-tailored]].
3. Builder lives at [[apps/api/src/features/resume/builder.ts]] (re-export of [[apps/pdf-parser/src/features/resume/builder.ts]] via the shared resume package — single source of truth).

---

## Subtasks

None.

---

## Files to Change

- [[apps/api/src/features/resume/service.ts]]
- [[apps/api/src/features/resume/strategies/index.ts]] — extend `TailorStrategy` interface with `produceEdits(...)` (or keep existing `tailor(...)` and adapt service to convert).
- [[apps/api/src/features/resume/builder.ts]] (depends on [[task-assemble-with-resume-builder]])

---

## Code References

- [[apps/api/src/features/resume/service.ts]]
- [[apps/api/src/features/resume/builder.ts]]
- [[apps/api/src/features/resume/strategies/index.ts]]
- [[apps/api/src/features/resume/schema.ts]]

---

## Related Tests

- [[test-tailor-builder-rejects-invalid-edit]]
- [[test-tailor-resume-happy-path]]

---

## Blockers

- [[task-assemble-with-resume-builder]]
- [[task-select-prompt-strategy]]

---

## Done Criteria

- Service seeds builder from base Resume, applies Strategy edits through builder, returns `.build()` output.
- A single invalid edit does not fail the whole call — base value retained, telemetry logged.
- Output always conforms to canonical `ResumeJson` (Zod-enforced at `.build()`).
- [[test-tailor-builder-rejects-invalid-edit]] passes.

---

## Notes

Cross-feature: same builder module is used by [[task-assemble-with-resume-builder]] ([[feature-resume-parse]]) and [[task-normalise-via-resume-builder]] ([[feature-linkedin-sync]]). See [[ec-tailor-edit-violates-schema]] for the failure path.
