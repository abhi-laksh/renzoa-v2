# TRD: Key Concepts & Topics

**Date:** 2026-04-16
**Status:** Draft
**Author:** Renzoa Team
**Priority:** Low (Post-MVP)

---

## 1. Problem Statement

Job descriptions often mention technologies, methodologies, and domain terms that candidates may not be familiar with. Candidates need a quick study guide — a list of key concepts extracted from the JD with brief, interview-level explanations — so they can prepare without spending hours researching.

---

## 2. Current State

- JD infrastructure exists from Feature 05 (`job_descriptions` table with `parsedData` containing keywords and skills)
- No concept extraction or explanation logic exists
- Queue infrastructure available for async LLM calls

---

## 3. Implementation Plan

### 3.1 Data Storage

This is a lightweight feature. Instead of a new table, add a `keyConcepts` column to the existing `job_descriptions` table:

- `keyConcepts` (text, nullable) — JSON array of concept objects

This keeps concepts tightly coupled with the JD they're derived from.

### 3.2 Concept Structure

```json
{
  "keyConcepts": [
    {
      "id": "kc_001",
      "name": "Design Systems",
      "category": "methodology",
      "explanation": "A design system is a collection of reusable components, patterns, and guidelines that ensure visual and functional consistency across a product. In interviews, be prepared to discuss component APIs, theming strategies, accessibility standards, and how you handle versioning and adoption across teams.",
      "relevance": "Listed as a core requirement — they want someone who can build and maintain their design system."
    },
    {
      "id": "kc_002",
      "name": "Server Components",
      "category": "technology",
      "explanation": "React Server Components (RSC) render on the server and send HTML to the client, reducing JavaScript bundle size. They can access server-side resources directly. Key distinction: they cannot use hooks or browser APIs. In Next.js, components are server components by default.",
      "relevance": "Next.js is in the tech stack — expect questions about when to use server vs client components."
    }
  ]
}
```

### 3.3 Concept Categories

| Category | Examples |
| -------- | -------- |
| `technology` | React, TypeScript, Kubernetes, Redis |
| `methodology` | Agile, CI/CD, TDD, design systems |
| `domain` | Fintech, healthcare compliance, e-commerce |
| `tool` | Figma, Datadog, Terraform |
| `concept` | Microservices, event-driven architecture, OAuth |

### 3.4 Generation Flow

1. User clicks "Extract Key Concepts" on a job description detail page
2. API enqueues `extract-key-concepts` job on `TASK_QUEUE`
3. Queue consumer:
   - Uses JD `parsedData` (requirements, skills, keywords) as input
   - LLM extracts 8-15 key concepts with explanations
   - Explanations are at "interview prep" depth (2-4 sentences)
   - Each concept includes a `relevance` note explaining why it matters for this JD
   - Validate with Zod, store in `keyConcepts` column
4. Client polls `GET /job-descriptions/:id` until `keyConcepts` is populated

### 3.5 LLM Prompt Strategy

```
System: You are a technical interview coach.

Rules:
- Extract 8-15 key concepts from the job description
- For each concept: provide a brief, interview-level explanation (2-4 sentences)
- Explain what the candidate should know to discuss this topic confidently
- Include a "relevance" note for why this concept matters for this specific role
- Categorize each concept (technology, methodology, domain, tool, concept)
- Do NOT include basic/obvious concepts (e.g., "HTML", "CSS" for a senior role)
- Focus on concepts that differentiate prepared candidates from unprepared ones
```

---

## 4. Files Summary

| Action | File | Change |
| ------ | ---- | ------ |
| Modify | `apps/api/src/db/schema.ts` | Add `keyConcepts` column to `job_descriptions` |
| Modify | `apps/api/src/tailoring/tailoring.schema.ts` | Add Zod schema for key concepts |
| Create | `apps/api/src/tailoring/concepts.route.ts` | Concept extraction endpoints (or add to existing JD routes) |
| Create | `apps/api/src/queue/handlers/extract-key-concepts.ts` | Queue handler |
| Create | `apps/web/src/components/key-concepts/concept-list.tsx` | Concept list with category grouping |
| Create | `apps/web/src/components/key-concepts/concept-card.tsx` | Individual concept card |
| Modify | `apps/web/src/app/job-descriptions/[id]/page.tsx` | Add key concepts section to JD detail page |
| Create | `apps/api/migrations/NNNN_add_key_concepts.sql` | Migration to add column |

---

## 6. Implementation Order

1. DB migration (add `keyConcepts` column to `job_descriptions`)
2. Zod schema for key concepts array
3. API endpoint to trigger concept extraction
4. API endpoint to get concepts (part of JD detail response)
5. LLM prompt engineering
6. Queue handler
7. Frontend concept list component
8. Concept card component with category badges
9. Integration into JD detail page

---

## 7. Verification Checklist

- [ ] Triggering extraction enqueues a job and returns success
- [ ] Queue consumer produces 8-15 concepts from a typical JD
- [ ] Each concept has name, category, explanation, and relevance
- [ ] Explanations are 2-4 sentences and interview-appropriate
- [ ] Categories are correctly assigned
- [ ] Concepts are stored in the `keyConcepts` column on `job_descriptions`
- [ ] `GET /job-descriptions/:id` returns concepts when populated
- [ ] Re-extracting overwrites previous concepts
- [ ] Basic/obvious concepts are excluded
- [ ] Frontend displays concepts grouped by category
- [ ] Concept cards are expandable (show/hide explanation)
- [ ] Works for JDs in different domains (tech, finance, healthcare)

---

## 8. Risks & Mitigations

| Risk | Impact | Mitigation |
| ---- | ------ | ---------- |
| Explanations are too shallow | Not useful for preparation | Prompt for "interview-level" depth; include what to discuss, not just definitions |
| Explanations are too deep / encyclopedic | Overwhelming, user won't read | Cap at 4 sentences; focus on practical interview relevance |
| Too many concepts extracted (20+) | Overwhelming | Limit to 15 in Zod validation; prompt asks for 8-15 |
| Concepts don't match JD requirements | Irrelevant preparation | Use `parsedData.requirements` and `parsedData.skills` as primary input, not raw text |
| LLM hallucinates non-existent concepts | Confusion | Validate that concept names appear in the original JD text or are directly implied by it |

---

## 9. References

- docs/IDEA.md — "Key concepts/topics"
- docs/features/05-jd-tailoring/trd.md — JD parsing infrastructure
- docs/db-schema.md — `keyConcepts` column on `job_descriptions` table
- docs/llm-integration.md — Queue flow and prompt architecture
