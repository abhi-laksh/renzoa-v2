# TRD: Resume Analysis & ATS Scoring

**Date:** 2026-04-16
**Status:** Draft
**Author:** Renzoa Team
**Priority:** High

---

## 1. Problem Statement

Users don't know what's wrong with their resume or how to improve it. They need automated, actionable feedback on content quality, ATS compatibility, and completeness. The system should detect issues, score the resume, and provide specific suggestions — not vague advice.

---

## 2. Current State

- Structured resume data exists after Feature 01 (parsing)
- No analysis logic, scoring, or improvement endpoints exist
- LLM integration planned but not yet implemented
- `resume_analyses` table does not exist yet

---

## 3. Implementation Plan

### 3.1 Database Schema

**resume_analyses**
- `id` (text, PK)
- `resume_id` (text, FK → resumes.id)
- `ats_score` (integer, 0–100)
- `completeness_score` (integer, 0–100)
- `impact_score` (integer, 0–100)
- `overall_score` (integer, 0–100)
- `issues` (text, JSON) — array of `{ type, severity, section, message, suggestion }`
- `suggestions` (text, JSON) — array of `{ section, original, improved, reason }`
- `status` (text) — `pending | analyzing | completed | failed`
- `created_at` (integer, epoch ms)

### 3.2 Analysis Flow

1. User clicks "Analyze Resume" on a parsed resume
2. API creates `resume_analyses` row with status `pending`
3. Enqueue analysis job on `TASK_QUEUE`
4. Queue consumer:
   - Serialize all sections into a structured prompt
   - Send to LLM with scoring rubric
   - LLM returns scores + issues + suggestions
   - Validate with Zod, persist to DB
   - Update status to `completed`
5. Client polls until complete, then displays results

### 3.3 Scoring Rubric (sent to LLM)

- **ATS Score**: Keyword density, standard section headers, no images/tables/columns, consistent date formats, parseable by ATS
- **Completeness Score**: All key sections present, no empty sections, contact info complete, sufficient bullet points per role
- **Impact Score**: Action verbs, quantified achievements, specificity, relevance of skills
- **Overall**: Weighted average (ATS 30%, Completeness 30%, Impact 40%)

### 3.4 Issue Types

- `missing_section` — e.g., "No summary section found"
- `weak_bullet` — e.g., "Bullet lacks quantified impact"
- `formatting` — e.g., "Inconsistent date format"
- `ats_risk` — e.g., "Section header 'What I Do' may not be recognized by ATS"
- `content_gap` — e.g., "No skills section despite technical role"
- `length` — e.g., "Resume exceeds 2 pages"

### 3.5 Auto-Improve (Apply Suggestions)

- Each suggestion includes `original` and `improved` text
- User can accept/reject individual suggestions
- Accepting a suggestion triggers a section PATCH (reuses editor API)

---

## 4. Files Summary

| Action | File | Change |
| ------ | ---- | ------ |
| Modify | `apps/api/src/db/schema.ts` | Add `resume_analyses` table |
| Create | `apps/api/src/analysis/analysis.route.ts` | Trigger + fetch analysis endpoints |
| Create | `apps/api/src/analysis/analysis.service.ts` | Orchestration, LLM prompt construction |
| Create | `apps/api/src/analysis/analysis.repository.ts` | DB queries |
| Create | `apps/api/src/analysis/analysis.schema.ts` | Zod schemas for scores, issues, suggestions |
| Create | `apps/api/src/queue/handlers/analyze-resume.ts` | Queue handler |
| Create | `apps/web/src/components/analysis/score-card.tsx` | Score display (circular gauge) |
| Create | `apps/web/src/components/analysis/issues-list.tsx` | Issue list with severity badges |
| Create | `apps/web/src/components/analysis/suggestion-card.tsx` | Before/after diff with accept/reject |
| Create | `apps/web/src/app/resumes/[id]/analysis/page.tsx` | Analysis results page |

---

## 6. Implementation Order

1. DB schema for `resume_analyses`
2. Analysis API endpoints (trigger, get)
3. LLM prompt engineering for scoring + issue detection
4. Queue handler for async analysis
5. Frontend score display components
6. Issues list with severity and section linking
7. Suggestion cards with accept/reject flow
8. Wire accept → section PATCH

---

## 7. Verification Checklist

- [ ] Triggering analysis creates a pending record and enqueues job
- [ ] Queue consumer produces valid scores (0–100 range)
- [ ] Issues array has correct structure (type, severity, section, message)
- [ ] Suggestions include original and improved text
- [ ] Cannot trigger analysis on a resume that's still parsing
- [ ] Re-analyzing creates a new analysis (keeps history)
- [ ] Accepting a suggestion updates the section data via PATCH
- [ ] Frontend displays scores, issues, and suggestions correctly
- [ ] Analysis for another user's resume returns 403

---

## 8. Risks & Mitigations

| Risk | Impact | Mitigation |
| ---- | ------ | ---------- |
| LLM scoring is inconsistent across runs | User confusion, distrust | Use temperature 0, detailed rubric in prompt, cache analysis results |
| LLM suggestions change meaning of content | User applies bad edit | Always show before/after diff; user must explicitly accept each suggestion |
| Analysis takes too long (>30s) | User abandons | Queue + polling pattern; show estimated time; cache recent analyses |
| LLM hallucinates issues that don't exist | False positives annoy user | Validate issues reference actual sections; filter confidence < 0.7 |

---

## 9. References

- docs/IDEA.md — "Detect issues (clear, simple feedback)" + "Improve content based on ATS standards"
- docs/features/01-resume-upload-parsing/api-contract.md — section data shapes
