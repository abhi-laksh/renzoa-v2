---
id: "feature-concept-topics"
type: "feature"
name: "Concept / Topic Extraction"
status: "planned"
priority: "p1"
summary: "Extract a deduplicated list of concepts/topics from a stored Resume + Job, used to drive study lists and to seed [[feature-interview-qa]]. Strategy registry (default: `taxonomy-grounded`)."
domain: "interview-q-and-a"
owner: "platform"
parent: ""
impact: "Feeds interview prep and possibly future study modules."
decision: "Single tRPC procedure with strategy-selectable extraction; persist as `topic_sets` row."
keywords: ["topics", "concepts", "ai-sdk", "strategy", "trpc"]
updated: "2026-04-26"
tags: ["feature", "interview-qa", "ai"]
---

## Overview

`concept-topics` is `concepts.extract({ resumeId, jobId, strategy? })` on [[api]]. It produces a deduplicated topic list per `(resume, job)` pair. Often consumed before [[feature-interview-qa]] to scope question generation.

---

## Problem

Open-ended Q&A drifts. A bounded topic list anchors generation and lets users see coverage at a glance.

---

## Goal

- Deterministic-ish extraction of topics/concepts.
- Persist as a queryable list.
- Pluggable extraction strategy.

---

## Scope

In:
- `concepts.extract` tRPC.
- Strategy registry, initial: `taxonomy-grounded`.
- Persist `topic_sets`.

Out:
- Topic-driven Q&A loop (lives in [[feature-interview-qa]]).
- Custom user taxonomies.

---

## Parent App

[[api]]

---

## Sub-Features

- Topic extraction strategy.

---

## Tasks

- [[task-extract-topics-strategy]]
- [[task-persist-topics]]

---

## Code / File References

- [[apps/api/src/features/concepts/router.ts]]
- [[apps/api/src/features/concepts/service.ts]]
- [[apps/api/src/features/concepts/repository.ts]]
- [[apps/api/src/features/concepts/schema.ts]]
- [[apps/api/src/features/concepts/strategies/index.ts]]
- [[apps/api/src/features/concepts/strategies/taxonomy-grounded.ts]]
- [[apps/api/src/adapters/ai.ts]]
- [[apps/api/src/features/resume/repository.ts]]
- [[apps/api/src/features/jobs/repository.ts]]

---

## Dependencies

- [[api]], [[api-arch]]
- [[feature-g-auth]]
- [[feature-resume-parse]]
- [[feature-jobs]]
- Often paired with [[feature-interview-qa]].
- Tools: [[tool-trpc]], [[tool-zod]], [[tool-ai-sdk]], [[tool-drizzle-orm]], [[tool-cf-d1-db]].

---

## Done Criteria

- Returns `{ topicSetId, topics: string[] }` deduplicated.
- `topic_sets` row persisted.
- Test [[test-concept-topics-happy-path]] passes.

---

## Web Surface

Surfaced as a tab inside the resume detail view in [[web]].

- Routes: tabs on [[apps/web/app/(protected)/resumes/[id]/page.tsx]] (sibling to interview Q&A).
- Components:
  - [[apps/web/features/concept-topics/components/TopicCloud.tsx]] / [[apps/web/features/concept-topics/components/TopicList.tsx]]
  - [[apps/web/features/concept-topics/components/GenerateTopicsButton.tsx]] — opens form, calls `concepts.extract`.
- Forms: `GenerateTopicsForm` ([[apps/web/features/concept-topics/lib/generate-topics.schema.ts]]) → `concepts.extract` on [[apps/api/src/features/concepts/router.ts]].
- tRPC procedures consumed: `concepts.extract`, `concepts.list` — on [[apps/api/src/features/concepts/router.ts]].

## Notes

- **Strategy pattern**: extraction style is pluggable.
- **Adapter pattern**: AI SDK behind adapter.
- Output capped to N topics (default 30).
