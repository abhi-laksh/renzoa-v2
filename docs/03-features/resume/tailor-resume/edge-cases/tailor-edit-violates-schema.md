---
id: "ec-tailor-edit-violates-schema"
type: "edge-case"
name: "Tailor Strategy emits an edit that violates canonical schema"
status: "open"
summary: "A `TailorStrategy` produces a patch (e.g. invalid date format, oversized field, wrong enum) that, if applied, would fail `ResumeBuilder.build()` Zod validation. Builder must reject the bad edit and fall back to the base value rather than fail the whole tailoring."
keywords: ["builder", "strategy", "tailor", "zod", "validation"]
updated: "2026-04-26"
tags: ["edge-case", "tailor-resume"]
---

## Overview

Tailor Strategies emit edit sets (patch lists) that the service applies through a `ResumeBuilder` seeded from the base Resume. When a single edit would invalidate the canonical schema (bad date, wrong enum, exceeds max length, etc.), the builder must surface the violation per-edit so the service can fall back to the base value rather than fail the whole `tailor.resume` call.

---

## Scenario

- Strategy rewrites a `work[i].endDate` to a string that doesn't match the date schema.
- Strategy emits a `summary` that exceeds the schema's max-length.
- Strategy outputs a skill entry whose `level` enum is not in the canonical set.

---

## Why It Happens

LLMs hallucinate plausible-but-invalid values, especially under prompt drift or model swaps. The Strategy layer cannot pre-validate every patch against the full Zod schema cheaply.

---

## Expected Behavior

- Per-edit `try { applyEdit(builder, edit) } catch { telemetry.warn('tailor.edit_rejected'); /* leave base value */ }`.
- `builder.build()` runs the final canonical Zod parse; if the base values are valid (they always are, since the base Resume was previously validated) the build succeeds.
- The tailored Resume is returned with the bad edits silently dropped to base — surfaced in telemetry, not as a user error.

---

## Failure Behavior

If unhandled: a single bad edit fails the whole `tailor.resume` call. User sees `INTERNAL_SERVER_ERROR` despite most edits being valid. Strategy cannot be debugged because we don't know which edit failed.

---

## Impacted Feature

[[feature-tailor-resume]]

---

## Impacted Code / Files

- [[apps/api/src/features/resume/service.ts]] — per-edit try/catch wrapper.
- [[apps/api/src/features/resume/builder.ts]] — `.build()` Zod parse.
- [[apps/api/src/features/resume/strategies/index.ts]] — Strategy emits typed `Edit[]`.

---

## Test Coverage

[[test-tailor-builder-rejects-invalid-edit]]

---

## Mitigation / Handling

- Per-edit try/catch in service; telemetry counter per `(strategyKey, op)` to detect prompt drift.
- Builder enforces canonical Zod at `.build()` so even an unhandled bad edit cannot land in the database.
- Future: add a `dryApply(builder, edit)` step that pre-validates each edit before mutating.

---

## Notes

Related task: [[task-apply-tailor-edits-with-builder]]. Builder + Strategy split is what makes this graceful — Strategy decides what to change, Builder enforces how.
