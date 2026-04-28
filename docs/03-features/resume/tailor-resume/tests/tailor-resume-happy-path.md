---
id: "test-tailor-resume-happy-path"
type: "test"
name: "Tailor resume — happy path"
status: "draft"
test_type: "integration"
summary: "Call `tailor.resume` with a valid (resumeId, jobId, strategy); assert tailored row + Zod-valid output."
keywords: ["tailor", "happy-path"]
updated: "2026-04-26"
tags: ["test", "tailor-resume"]
---

## Overview

End-to-end happy path through tRPC.

## What Is Being Tested

`tailor.resume` in [[apps/api/src/features/resume/router.ts]].

## Test Cases

- Returns `{ tailoredResumeId, resume }` where `resume` parses under `ResumeJson`.
- `tailored_resumes` row exists with FKs.
- AI adapter called once with the strategy's prompt.

## Pass Criteria

All three.

## Failure Criteria

Any drift.

## Setup / Preconditions

Authenticated user; pre-seeded Resume + Job rows; AI adapter stubbed.

## How to Run

`pnpm --filter api test -- features/resume`

## Related Code

- [[apps/api/src/features/resume/router.ts]]
- [[apps/api/src/features/resume/service.ts]]

## Related Task

[[task-validate-and-persist-tailored]]

## Notes

—
