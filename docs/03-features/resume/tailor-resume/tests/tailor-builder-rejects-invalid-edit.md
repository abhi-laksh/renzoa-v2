---
id: "test-tailor-builder-rejects-invalid-edit"
type: "test"
name: "Tailor builder rejects invalid Strategy edits"
status: "draft"
test_type: "unit"
summary: "Unit test for the per-edit fallback path in `tailorResume`. Seeds `ResumeBuilder` from a base Resume, applies a mix of valid and invalid edits, and asserts invalid edits are silently dropped to base values while `.build()` still returns a Zod-valid Resume."
keywords: ["builder", "strategy", "tailor", "unit-test", "fallback"]
updated: "2026-04-26"
tags: ["test", "tailor-resume"]
---

## Overview

Guards the Builder + Strategy split: a single bad edit must not fail the whole tailoring. Test runs in isolation against the builder + service edit-applier — no AI SDK, no D1.

---

## What Is Being Tested

- [[apps/api/src/features/resume/builder.ts]] (`.build()` Zod parse).
- [[apps/api/src/features/resume/service.ts]] — per-edit `try/catch` fallback path.

---

## Test Cases

- **Bad date in `replaceWork.endDate`** — edit rejected; `.build()` succeeds; resulting `work[i].endDate` equals the base value.
- **Oversized `rewriteSummary`** — edit rejected; base summary retained; `.build()` succeeds.
- **Wrong enum in `addSkill.level`** — edit rejected; skill not added (or added with base level if a replace); `.build()` succeeds.
- **Mixed batch** — three valid edits + two invalid; valid edits land, invalid drop to base, `.build()` returns Zod-valid Resume.
- **Telemetry** — assert a `tailor.edit_rejected` counter increments per rejected edit.

---

## Pass Criteria

- `.build()` returns Zod-valid `ResumeJson` in every case above.
- Invalid edits never appear in the output.
- Valid edits in the same batch as invalid ones still land.

---

## Failure Criteria

- A single bad edit propagates and fails `.build()`.
- An invalid value lands in output (would mean Zod was bypassed).
- Valid edits in a mixed batch are dropped because of unrelated bad edits.

---

## Setup / Preconditions

- Base Resume fixture (Zod-valid).
- Hand-crafted `Edit[]` mixing valid + invalid.
- No AI SDK, no D1 — pure unit.

---

## How to Run

`pnpm --filter api test -- tailor-builder`

---

## Related Code

- [[apps/api/src/features/resume/builder.ts]]
- [[apps/api/src/features/resume/service.ts]]
- [[apps/api/src/features/resume/strategies/index.ts]]
- [[apps/api/src/features/resume/schema.ts]]

---

## Related Task

[[task-apply-tailor-edits-with-builder]]

---

## Notes

Pairs with [[ec-tailor-edit-violates-schema]]. Plain Vitest, no Workers pool needed.
