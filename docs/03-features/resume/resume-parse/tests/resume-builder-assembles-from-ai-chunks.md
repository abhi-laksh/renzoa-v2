---
id: "test-resume-builder-assembles-from-ai-chunks"
type: "test"
name: "ResumeBuilder assembles canonical Resume from AI chunks"
status: "draft"
test_type: "unit"
summary: "Pure unit test for `ResumeBuilder`. Feeds section-by-section AI-shaped chunks via setters; asserts `.build()` returns a Zod-valid `ResumeJson` and `.buildPartial()` returns a Resume flagged `parseStatus: \"partial\"` when sections are missing."
keywords: ["builder", "unit-test", "zod", "assembly"]
updated: "2026-04-26"
tags: ["test", "resume-parse"]
---

## Overview

Unit-level guard for the `ResumeBuilder` contract. No Workers pool, no D1, no AI SDK — just the builder and the canonical Zod schema.

---

## What Is Being Tested

[[apps/pdf-parser/src/features/resume/builder.ts]] (and its re-export at [[apps/api/src/features/resume/builder.ts]]).

---

## Test Cases

- **Strict build, all sections** — `setBasics`, multiple `addWork`, `addEducation`, `addSkill`, `addProject`, `addCertification`, `addLanguage`; `.build()` returns a `ResumeJson` that matches a deep-equal fixture.
- **Strict build rejects missing required** — omit `basics`; `.build()` throws a Zod error.
- **`addWork` dedupe** — adding the same entry twice produces one row in output (stable-key dedupe).
- **`buildPartial` allows missing optional sections** — only `basics + work` set; `.buildPartial()` returns a `ResumeJson` with empty `education/skills/...` and `parseStatus: "partial"`.
- **Chunked accumulation** — call setters across many invocations (simulating AI chunk-streaming); final `.build()` matches the all-at-once equivalent.
- **Schema parity across re-export** — import from [[apps/api/src/features/resume/builder.ts]] and run the same suite; results identical (proves single source of truth).

---

## Pass Criteria

All cases above succeed. Builder enforces canonical schema at `.build()`. Same module behaves identically when imported from [[api]] or [[pdf-parser-app]].

---

## Failure Criteria

- `.build()` accepts a missing required field.
- `.buildPartial()` does not flag `parseStatus: "partial"`.
- [[pdf-parser-app]] and [[api]] re-exports diverge in behaviour (would mean drift between ingestion paths).

---

## Setup / Preconditions

Pure TS test. No bindings. Fixtures in `apps/pdf-parser/test/fixtures/resume-chunks/`.

---

## How to Run

`pnpm --filter pdf-parser test -- builder`

---

## Related Code

- [[apps/pdf-parser/src/features/resume/builder.ts]]
- [[apps/api/src/features/resume/builder.ts]]
- [[apps/api/src/features/resume/schema.ts]]

---

## Related Task

[[task-assemble-with-resume-builder]]

---

## Notes

Plain Vitest — does not need [[tool-cloudflare-vitest-pool-workers]]. Pairs with [[ec-builder-partial-build]].
