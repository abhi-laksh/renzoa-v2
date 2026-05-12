---
id: "feature-linkedin-sync"
type: "feature"
name: "LinkedIn Sync (Apify HarvestAPI → Resume)"
status: "implemented"
priority: "p1"
summary: "User pastes a LinkedIn URL on api; the server calls Apify HarvestAPI, caches the raw payload in KV, normalises it to the canonical Resume schema, and persists. Optionally routes through the pdf-parse queue to share the PDF parser app pipeline with [[feature-resume-parse]]."
domain: "linkedin-sync"
owner: "platform"
parent: ""
impact: "Alternative ingestion path. Produces the same canonical Resume JSON as [[feature-resume-parse]] so all downstream features work identically."
decision: "Cache Apify result in KV keyed by URL; normalise via the LinkedInParsingStrategy shared with the PDF parser app pipeline; canonical schema is the contract."
keywords: ["linkedin", "apify", "ingestion", "kv-cache", "strategy"]
updated: "2026-04-29"
tags: ["feature", "linkedin-sync", "ingestion"]
---

## Overview

`linkedin-sync` is `linkedin.sync({ url })` on [[api]]. The server validates the URL, checks KV for a cached Apify payload, calls Apify HarvestAPI on cache miss, caches the result, normalises via `LinkedInParsingStrategy`, and persists a Resume row that conforms to the same canonical schema as [[feature-resume-parse]] outputs.

---

## Problem

Users do not always have a current PDF resume but they do have a LinkedIn profile. Without LinkedIn ingestion the product is gated behind producing a PDF.

---

## Goal

- Accept a LinkedIn URL, return a stored Resume id.
- Cache scrapes in KV to avoid repeated Apify cost.
- Use the same canonical Resume schema as [[feature-resume-parse]] so all downstream features are source-agnostic.

---

## Scope

In:
- `linkedin.sync` tRPC procedure.
- Apify adapter call + KV cache.
- Normalisation via `LinkedInParsingStrategy`.
- Resume persistence.

Out:
- LinkedIn OAuth (Apify is sufficient).
- Background re-sync (future).

---

## Parent App

[[api]] (with optional handoff to [[pdf-parser-app]] when running through the queue path).

---

## Sub-Features

- KV-backed scrape cache.
- `LinkedInParsingStrategy` (shared with [[pdf-parser-arch]]).

---

## Tasks

- [[task-accept-linkedin-url]]
- [[task-call-apify-harvest]]
- [[task-cache-result-in-kv]]
- [[task-normalise-to-resume-schema]]
- [[task-normalise-via-resume-builder]]
- [[task-persist-resume-json-linkedin]]

---

## Code / File References

- [[apps/api/src/features/linkedin-sync/router.ts]]
- [[apps/api/src/features/linkedin-sync/service.ts]]
- [[apps/api/src/features/linkedin-sync/repository.ts]]
- [[apps/api/src/features/linkedin-sync/schema.ts]]
- [[apps/api/src/adapters/apify.ts]]
- [[apps/api/src/adapters/kv.ts]] — KV cache wrapper.
- [[apps/api/src/features/resume/repository.ts]] — `upsert(userId, ResumeJson)`.
- [[apps/api/src/features/resume/schema.ts]] — canonical Resume Zod (shared).
- [[apps/pdf-parser/src/strategies/parsing/linkedin.ts]] — same strategy when routed via queue.
- [[apps/api/src/features/resume/builder.ts]] / [[apps/pdf-parser/src/features/resume/builder.ts]] — shared `ResumeBuilder` the Apify normaliser writes through. Same module across [[api]] and [[pdf-parser-app]] via the shared resume package.

---

## Dependencies

- [[api]], [[api-arch]]
- [[feature-g-auth]]
- Optional handoff: [[feature-resume-parse]] / [[pdf-parser-app]] when going via queue.
- Downstream consumers: [[feature-tailor-resume]], [[feature-tailor-cover-letter]], [[feature-interview-qa]], [[feature-concept-topics]].
- Tools: [[tool-trpc]], [[tool-zod]], [[tool-cf-kv]], [[tool-drizzle-orm]], [[tool-cf-d1-db]].
- External: Apify HarvestAPI.

---

## Done Criteria

- Valid LinkedIn URL → `{ resumeId }` and a `resumes` row whose JSON conforms to the canonical schema.
- Repeat call within TTL serves from KV (no Apify hit).
- Invalid URL → typed `BAD_REQUEST` ([[ec-invalid-linkedin-url]]).
- Apify rate limit / empty / private profile → typed errors and no Resume row written.
- Tests [[test-linkedin-sync-happy-path]], [[test-linkedin-sync-cache-hit]] pass.

---

## Web Surface

Surfaced as a form on the user's profile page in [[web]] (and offered as an alternative ingestion path on the resume `new` page).

- Routes:
  - [[apps/web/app/(protected)/profile/page.tsx]] — primary surface (paste LinkedIn URL).
  - [[apps/web/app/(protected)/resumes/new/page.tsx]] — also offers LinkedIn import as one of three creation paths.
- Components:
  - [[apps/web/features/linkedin-sync/components/LinkedInUrlForm.tsx]] — RHF + zod URL form.
  - [[apps/web/features/linkedin-sync/components/SyncStatus.tsx]] — pending / synced / failed states.
- Forms: `LinkedInUrlForm` ([[apps/web/features/linkedin-sync/lib/linkedin-url.schema.ts]]) → `linkedin.sync` on [[apps/api/src/features/linkedin-sync/router.ts]].
- tRPC procedures consumed: `linkedin.sync` — on [[apps/api/src/features/linkedin-sync/router.ts]].
- On success: `{ resumeId }` returned; web invalidates `resume.list` and routes to `/resumes/<id>/edit`.

## Notes

- **Strategy pattern**: `LinkedInParsingStrategy` is the same strategy used by [[pdf-parser-arch]] when LinkedIn ingestion is queued. Must produce identical canonical output regardless of caller.
- **Builder pattern**: the Apify normaliser walks the HarvestAPI response and writes through a `ResumeBuilder` ([[apps/api/src/features/resume/builder.ts]] — same module as the PDF parser app's [[apps/pdf-parser/src/features/resume/builder.ts]]) for output schema parity with [[feature-resume-parse]]. The mapping function ([[task-normalise-to-resume-schema]]) defines *which Apify field maps to which builder setter*; the builder ([[task-normalise-via-resume-builder]]) is the assembly + validation mechanism. Same `.build()` Zod parse runs regardless of caller, so PDF and LinkedIn paths cannot drift.
- **Adapter pattern**: Apify behind [[apps/api/src/adapters/apify.ts]]; KV behind a thin adapter.
- KV TTL: 24h initial; tune later. Key: `linkedin:scrape:<sha256(url)>`.
- For very large payloads consider stashing the raw in R2 and KV holds only the pointer.
