# TRD: Interview Preparation

**Date:** 2026-04-16
**Status:** Draft
**Author:** Renzoa Team
**Priority:** Medium (Post-MVP)

---

## 1. Problem Statement

Candidates don't know what questions to expect in an interview and struggle to articulate their experience in interview format. The system should generate likely interview questions and suggested answers based on the user's resume and a specific job description. This combines "Interview Q&A" and "Suggested answers based on role" from the product vision.

---

## 2. Current State

- JD infrastructure exists from Feature 05 (parsing, keyword extraction)
- Structured resume data available from Features 01 + 02
- Queue infrastructure ready for async LLM calls
- No interview prep logic, DB table, or UI exists

---

## 3. Implementation Plan

### 3.1 Database Schema

**interview_preps**
- `id` (text, PK, prefix: `itp_`)
- `user_id` (text, FK → user.id)
- `resume_id` (text, FK → resumes.id)
- `job_description_id` (text, FK → job_descriptions.id)
- `status` (text) — `pending | generating | completed | failed`
- `questions` (text, nullable) — JSON array of question objects
- `created_at` (integer, epoch ms)

### 3.2 Question Structure

```json
{
  "questions": [
    {
      "id": "q_001",
      "category": "behavioral",
      "question": "Tell me about a time you led a team through a challenging technical migration.",
      "suggestedAnswer": "At Acme Corp, I led the migration of our monolith to microservices. The challenge was coordinating across 4 teams while maintaining 99.9% uptime. I established a phased rollout plan with feature flags, which reduced risk. The result was a 60% reduction in deploy time and zero customer-facing incidents during the transition.",
      "tips": "Use STAR format. Emphasize the scale (4 teams, 99.9% uptime) and measurable outcome (60% reduction)."
    }
  ]
}
```

### 3.3 Question Categories

| Category | Count | Focus |
| -------- | ----- | ----- |
| Behavioral | 4-5 | Past experiences using STAR format. Drawn from resume achievements. |
| Technical | 4-5 | Role-specific based on JD skills and technologies. |
| Situational | 2-3 | Hypothetical scenarios relevant to the role. |
| General | 2-3 | "Tell me about yourself", "Why this role?", "Why this company?" |

Target: 10-15 questions total per generation.

### 3.4 Generation Flow

1. User selects a parsed resume and a job description
2. API creates `interview_preps` row with status `pending`
3. Enqueue `generate-interview-prep` job on `TASK_QUEUE`
4. Queue consumer:
   - Serialize resume sections + parsed JD into prompt
   - LLM generates questions across all categories with suggested answers
   - Answers are grounded in the user's actual experience (specific projects, metrics, roles)
   - Validate output with Zod
   - Store questions, update status to `completed`
5. Client polls until complete, then displays questions

### 3.5 Answer Quality Rules

- Answers must reference specific items from the user's resume (company names, project names, metrics)
- Behavioral answers follow STAR format (Situation, Task, Action, Result)
- Technical answers are factual, not opinionated
- General answers (e.g., "Why this role?") connect resume experience to JD requirements
- Answers are conversational, not robotic — written as if the candidate is speaking

### 3.6 LLM Prompt Strategy

```
System: You are an interview coach preparing a candidate for a specific role.

Rules:
- Generate 10-15 questions across 4 categories: behavioral, technical, situational, general
- Base ALL suggested answers on the candidate's actual experience from the resume
- DO NOT fabricate achievements, metrics, or experiences
- Behavioral answers: use STAR format
- Technical answers: reference specific technologies from the resume and JD
- Keep answers concise (100-200 words each)
- Include 1-2 practical tips per question
```

---

## 4. Files Summary

| Action | File | Change |
| ------ | ---- | ------ |
| Modify | `apps/api/src/db/schema.ts` | Add `interview_preps` table |
| Create | `apps/api/src/interview-prep/interview-prep.route.ts` | CRUD + generation trigger |
| Create | `apps/api/src/interview-prep/interview-prep.service.ts` | Generation orchestration |
| Create | `apps/api/src/interview-prep/interview-prep.repository.ts` | DB queries |
| Create | `apps/api/src/interview-prep/interview-prep.schema.ts` | Zod schemas for questions |
| Create | `apps/api/src/interview-prep/interview-prep.dto.ts` | TypeScript types |
| Create | `apps/api/src/interview-prep/interview-prep.types.ts` | Service/repository interfaces |
| Create | `apps/api/src/queue/handlers/generate-interview-prep.ts` | Queue handler |
| Create | `apps/web/src/app/interview-prep/page.tsx` | Interview prep list page |
| Create | `apps/web/src/app/interview-prep/new/page.tsx` | Generation form |
| Create | `apps/web/src/app/interview-prep/[id]/page.tsx` | Questions display page |
| Create | `apps/web/src/components/interview-prep/question-card.tsx` | Question + answer card component |
| Create | `apps/web/src/components/interview-prep/category-tabs.tsx` | Category filter tabs |
| Create | `apps/web/src/components/interview-prep/generator-form.tsx` | Resume + JD selection form |
| Create | `apps/web/src/api-services/interview-prep/` | API hooks and request functions |
| Create | `apps/api/migrations/NNNN_add_interview_preps.sql` | Migration file |

---

## 6. Implementation Order

1. DB schema + migration (`interview_preps` table)
2. Interview prep CRUD API endpoints
3. LLM prompt engineering for question generation
4. Queue handler for async generation
5. Frontend generation form (resume + JD picker)
6. Questions display page with category tabs
7. Question card component (expandable answer + tips)
8. Polling for generation status

---

## 7. Verification Checklist

- [ ] Generation produces 10-15 questions across all 4 categories
- [ ] Behavioral questions reference actual resume experience
- [ ] Technical questions align with JD-required skills
- [ ] Suggested answers include specific details from the resume (company, metrics)
- [ ] Behavioral answers follow STAR format
- [ ] Tips are actionable and specific
- [ ] Category tabs filter questions correctly
- [ ] Cannot generate without a parsed resume
- [ ] Cannot generate without a job description
- [ ] User A cannot access User B's interview preps
- [ ] Failed generation sets status to `failed`
- [ ] Polling works until completion

---

## 8. Risks & Mitigations

| Risk | Impact | Mitigation |
| ---- | ------ | ---------- |
| Answers sound robotic/scripted | User can't use them naturally | Prompt for conversational tone; provide as "suggested answers" not scripts |
| Answers fabricate experience | User gives dishonest answers | Constrain to resume data only; validate references exist in resume sections |
| Too many or too few questions | Overwhelms or underwhelms user | Budget 10-15 in prompt; validate count with Zod |
| Technical questions too basic or too advanced | Mismatched difficulty | Match to JD experience level (junior/mid/senior extracted in Feature 05) |
| Duplicate questions across generations | Repetitive content | Temperature 0.3 provides slight variation; questions are JD-specific so different JDs produce different questions |

---

## 9. References

- docs/IDEA.md — "Interview Q&A" + "Suggested answers based on role"
- docs/features/05-jd-tailoring/trd.md — JD infrastructure (reused)
- docs/llm-integration.md — LLM prompt architecture and queue flow
