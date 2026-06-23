---
id: "feature-jobs"
type: "feature"
name: "Jobs (user-saved JDs)"
status: "implemented"
priority: "p1"
summary: "CRUD over user-saved jobs / JDs. Provides the JD input consumed by tailoring, cover letter, interview Q&A, and concept extraction features."
domain: "jobs"
owner: "platform"
parent: ""
impact: "Required input for every AI feature. Without a stored Job, tailoring procedures have nothing to target."
decision: "Plain CRUD via tRPC; one `jobs` table; no strategy here. Tailored artifacts reference jobs by FK."
keywords: ["jobs", "jd", "crud", "trpc"]
updated: "2026-04-26"
tags: ["feature", "jobs"]
---

## Overview

`jobs` is the `jobs` tRPC router on [[api]]: `create`, `list`, `get`, `delete`, `attachArtifact`. A Job is `(id, userId, title, company, jdText, url?, createdAt)`. Tailored resumes, cover letters, Q&A sets, and topic sets reference a `jobId`.

---

## Problem

The AI features all need a stable JD reference. Without persistence, users would re-paste JDs every time and provenance would be lost.

---

## Goal

- Persist user JDs with metadata.
- Enforce a maximum JD size to protect downstream LLM cost.
- Provide an attachment surface for tailored artifacts.

---

## Scope

In:
- `jobs.create`, `jobs.list`, `jobs.get`, `jobs.delete`, `jobs.attachArtifact`.
- Drizzle schema for `jobs` and FK columns on tailored entities.

Out:
- JD scraping from URL (future).
- Auto-import from job boards.

---

## Parent App

[[api]]

---

## Sub-Features

- None — flat CRUD.

---

## Tasks

- [[task-create-job]]
- [[task-list-jobs]]
- [[task-attach-tailored-artifacts]]

---

## Code / File References

- [[apps/api/src/features/jobs/router.ts]]
- [[apps/api/src/features/jobs/service.ts]]
- [[apps/api/src/features/jobs/repository.ts]]
- [[apps/api/src/features/jobs/schema.ts]]
- [[apps/api/src/db/schema.ts]] — `jobs`, `tailored_resumes`, `cover_letters`, `qa_sets`, `topic_sets`.

---

## Dependencies

- [[api]], [[api-arch]]
- [[feature-g-auth]]
- Consumers: [[feature-tailor-resume]], [[feature-tailor-cover-letter]], [[feature-interview-qa]], [[feature-concept-topics]].
- Tools: [[tool-trpc]], [[tool-zod]], [[tool-drizzle-orm]], [[tool-cf-d1-db]], [[tool-nanoid]].

---

## Done Criteria

- All five procedures behave per Zod contract.
- Oversize JD rejected before insert ([[ec-oversize-jd]]).
- Test [[test-jobs-crud-happy-path]] passes.

---

## Web Surface

CRUD UI for stored jobs/JDs in [[web]].

- Routes:
  - [[apps/web/app/(protected)/jobs/page.tsx]] — list.
  - [[apps/web/app/(protected)/jobs/new/page.tsx]] — create.
  - [[apps/web/app/(protected)/jobs/[id]/page.tsx]] — detail (with attached tailored resume + cover letter).
- Components:
  - [[apps/web/features/jobs/components/JobCard.tsx]] / [[apps/web/features/jobs/components/JobList.tsx]]
  - [[apps/web/features/jobs/components/JobForm.tsx]] — RHF + zod, submits to `jobs.create` / `jobs.update`.
  - [[apps/web/features/jobs/components/JobDetailView.tsx]] — surfaces `attachArtifact` results.
- Forms: `JobForm` ([[apps/web/features/jobs/lib/job.schema.ts]]) → `jobs.create` / `jobs.update` on [[apps/api/src/features/jobs/router.ts]].
- tRPC procedures consumed: `jobs.create`, `jobs.list`, `jobs.get`, `jobs.delete`, `jobs.attachArtifact` — on [[apps/api/src/features/jobs/router.ts]].

**Implemented**: list/new/detail routes, `JobCard`/`JobList`/`JobForm`/`JobDetailView` components, and `job.schema.ts` are live. `jobs.update` is not part of the API surface, so `JobForm` only drives `jobs.create`; an edit flow is a follow-up once `jobs.update` exists.

## Notes

- No Strategy or Adapter here — straightforward CRUD. Mention only because every other feature in this domain uses them; this one deliberately does not.
- `jdText` size cap configurable via env var; default 32 KB.
