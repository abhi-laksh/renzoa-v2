---
id: "feature-interview-qa"
type: "feature"
name: "Interview Q&A Generation"
status: "planned"
priority: "p1"
summary: "Generate interview question/answer pairs targeted at a stored Resume + Job. InterviewQaStrategy registry (behavioural, technical, system-design). AI SDK with Zod-typed array output."
domain: "interview-q-and-a"
owner: "platform"
parent: ""
impact: "Helps users prep. Depends on parsed Resume + Job."
decision: "Strategy registry per question style; persist a `qa_sets` row with an array of `{ question, answer, tags }`."
keywords: ["interview", "qa", "ai-sdk", "strategy", "trpc"]
updated: "2026-04-26"
tags: ["feature", "interview-qa", "ai"]
---

## Overview

`interview-qa` is `interviewQa.generate({ resumeId, jobId, strategy })` on [[api]]. Strategy chooses prompt + answer style. Result is a Zod-validated array persisted as a `qa_sets` row.

---

## Problem

Interview prep is unstructured. Users want a curated, JD-aware set of likely questions with model answers grounded in their own resume.

---

## Goal

- Produce N (configurable, default 10) Q&A pairs per generation.
- Validate AI output as a typed array; never persist a malformed payload.
- Multiple strategies for question style.

---

## Scope

In:
- `interviewQa.generate` tRPC procedure.
- `InterviewQaStrategy` registry (`behavioural`, `technical`, `system-design`).
- Persist `qa_sets`.

Out:
- Answer feedback / scoring (future).
- Voice/audio prep (future).

---

## Parent App

[[api]]

---

## Sub-Features

- `InterviewQaStrategy` registry.

---

## Tasks

- [[task-accept-resume-and-jd]]
- [[task-run-qa-generation-strategy]]
- [[task-persist-qa-set]]

---

## Code / File References

- [[apps/api/src/features/interview-qa/router.ts]]
- [[apps/api/src/features/interview-qa/service.ts]]
- [[apps/api/src/features/interview-qa/repository.ts]]
- [[apps/api/src/features/interview-qa/schema.ts]]
- [[apps/api/src/features/interview-qa/strategies/index.ts]]
- [[apps/api/src/features/interview-qa/strategies/behavioural.ts]]
- [[apps/api/src/features/interview-qa/strategies/technical.ts]]
- [[apps/api/src/features/interview-qa/strategies/system-design.ts]]
- [[apps/api/src/adapters/ai.ts]]
- [[apps/api/src/features/resume/repository.ts]]
- [[apps/api/src/features/jobs/repository.ts]]

---

## Dependencies

- [[api]], [[api-arch]]
- [[feature-g-auth]]
- [[feature-resume-parse]]
- [[feature-jobs]]
- Tools: [[tool-trpc]], [[tool-zod]], [[tool-ai-sdk]], [[tool-drizzle-orm]], [[tool-cf-d1-db]].

---

## Done Criteria

- Returns `{ qaSetId, items: QaItem[] }`.
- `qa_sets` row persisted.
- AI output not an array → see [[ec-ai-returns-non-array]] handling.
- Test [[test-interview-qa-happy-path]] passes.

---

## Web Surface

Surfaced as a tab inside the resume detail view in [[web]].

- Routes: tabs on [[apps/web/app/(protected)/resumes/[id]/page.tsx]] (also accessible from a job detail).
- Components:
  - [[apps/web/features/interview-qa/components/QaTabs.tsx]] — strategy tabs (`behavioural` / `technical` / `system-design`).
  - [[apps/web/features/interview-qa/components/QaList.tsx]] / [[apps/web/features/interview-qa/components/QaItem.tsx]]
  - [[apps/web/features/interview-qa/components/GenerateQaButton.tsx]] — opens form, calls `interviewQa.generate`.
- Forms: `GenerateQaForm` ([[apps/web/features/interview-qa/lib/generate-qa.schema.ts]]) → `interviewQa.generate` on [[apps/api/src/features/interview-qa/router.ts]].
- tRPC procedures consumed: `interviewQa.generate`, `interviewQa.list`, `interviewQa.get` — on [[apps/api/src/features/interview-qa/router.ts]].

## Notes

- **Strategy pattern** for question style.
- **Adapter pattern** wraps AI SDK.
- Use `generateObject` with `z.object({ items: z.array(QaItem) })` to make non-array output a schema error not a guess.
