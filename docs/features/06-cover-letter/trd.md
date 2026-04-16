# TRD: Cover Letter Generation

**Date:** 2026-04-16
**Status:** Draft
**Author:** Renzoa Team
**Priority:** Medium (Post-MVP)

---

## 1. Problem Statement

Writing a tailored cover letter for each job application is tedious and repetitive. Most candidates either skip it or submit a generic one. The system should generate a professional, personalized cover letter from the user's resume + a job description, with tone selection and inline editing.

---

## 2. Current State

- JD infrastructure exists from Feature 05 (`job_descriptions` table, JD parsing, URL scraping)
- Structured resume data available from Features 01 + 02
- Client-side PDF export exists from Feature 04 (@react-pdf/renderer)
- Queue infrastructure available for async LLM calls
- No cover letter logic, DB table, or UI exists

---

## 3. Implementation Plan

### 3.1 Database Schema

**cover_letters**
- `id` (text, PK, prefix: `cvl_`)
- `user_id` (text, FK → user.id)
- `resume_id` (text, FK → resumes.id)
- `job_description_id` (text, FK → job_descriptions.id)
- `status` (text) — `pending | generating | completed | failed`
- `tone` (text) — `professional | friendly | formal`
- `content` (text, nullable) — JSON: structured cover letter sections
- `created_at` (integer, epoch ms)
- `updated_at` (integer, epoch ms)

### 3.2 Content Structure

The LLM generates a structured cover letter with these sections:

```json
{
  "greeting": "Dear Hiring Manager,",
  "opening": "I am writing to express my interest in the Senior Frontend Engineer position at Acme Corp...",
  "body": [
    "In my current role at..., I led the migration to React/TypeScript...",
    "My experience with design systems aligns directly with your requirement for..."
  ],
  "closing": "I would welcome the opportunity to discuss how my experience can contribute to...",
  "signature": "Sincerely,\nJohn Doe"
}
```

### 3.3 Generation Flow

1. User selects a parsed resume and a job description (existing or new)
2. User chooses a tone (professional, friendly, formal)
3. API creates `cover_letters` row with status `pending`
4. Enqueue `generate-cover-letter` job on `TASK_QUEUE`
5. Queue consumer:
   - Serialize resume sections + parsed JD + tone into LLM prompt
   - Prompt constraints: use only real experience from resume, match JD keywords, follow tone
   - Call LLM, validate output with Zod
   - Store content, update status to `completed`
6. Client polls until complete, then displays the generated letter

### 3.4 Editing

- User can edit any section of the generated cover letter inline
- Reuses the same auto-save debounce pattern from Feature 02 (editor)
- Changes saved via `PATCH /cover-letters/:id`

### 3.5 Export

- Uses the same client-side @react-pdf/renderer approach as Feature 04
- Cover letter PDF template: single page, professional layout
- Header with user's contact info (from resume personal_info section)
- Body with the cover letter content
- Download via `pdf().toBlob()`

### 3.6 LLM Prompt Strategy

```
System: You are a professional cover letter writer.
Rules:
- Use ONLY the experience, skills, and achievements from the provided resume
- Match the tone: {professional|friendly|formal}
- Reference specific JD requirements and map them to the candidate's experience
- Keep it to 3-4 paragraphs (250-400 words)
- Do NOT fabricate qualifications, projects, or metrics
```

---

## 4. Files Summary

| Action | File | Change |
| ------ | ---- | ------ |
| Modify | `apps/api/src/db/schema.ts` | Add `cover_letters` table |
| Create | `apps/api/src/cover-letter/cover-letter.route.ts` | CRUD + generation trigger endpoints |
| Create | `apps/api/src/cover-letter/cover-letter.service.ts` | Generation orchestration |
| Create | `apps/api/src/cover-letter/cover-letter.repository.ts` | DB queries |
| Create | `apps/api/src/cover-letter/cover-letter.schema.ts` | Zod schemas for content, request/response |
| Create | `apps/api/src/cover-letter/cover-letter.dto.ts` | TypeScript types |
| Create | `apps/api/src/cover-letter/cover-letter.types.ts` | Service/repository interfaces |
| Create | `apps/api/src/queue/handlers/generate-cover-letter.ts` | Queue handler |
| Create | `apps/web/src/app/cover-letters/page.tsx` | Cover letter list page |
| Create | `apps/web/src/app/cover-letters/new/page.tsx` | Generation form (select resume + JD + tone) |
| Create | `apps/web/src/app/cover-letters/[id]/page.tsx` | Cover letter detail/editor page |
| Create | `apps/web/src/components/cover-letter/generator-form.tsx` | Resume + JD + tone selection form |
| Create | `apps/web/src/components/cover-letter/content-editor.tsx` | Inline editor for generated content |
| Create | `apps/web/src/components/cover-letter/pdf-preview.tsx` | Cover letter PDF preview |
| Create | `apps/web/src/components/export/templates/cover-letter.tsx` | Cover letter PDF template |
| Create | `apps/web/src/api-services/cover-letter/` | API hooks and request functions |
| Create | `apps/api/migrations/NNNN_add_cover_letters.sql` | Migration file |

---

## 6. Implementation Order

1. DB schema + migration (`cover_letters` table)
2. Cover letter CRUD API endpoints
3. LLM prompt engineering for cover letter generation
4. Queue handler for async generation
5. Frontend generation form (resume + JD + tone picker)
6. Content display and inline editor
7. Polling for generation status
8. Cover letter PDF template
9. PDF preview and download

---

## 7. Verification Checklist

- [ ] Generation produces a coherent cover letter with all sections (greeting, opening, body, closing, signature)
- [ ] Content references actual experience from the selected resume
- [ ] Content maps to specific requirements from the selected JD
- [ ] Tone matches user selection (professional vs friendly vs formal)
- [ ] Generated content is 250-400 words
- [ ] Can edit any section of the generated letter inline
- [ ] Edits persist after page refresh
- [ ] PDF export produces a clean, single-page letter
- [ ] Cannot generate without a parsed resume
- [ ] Cannot generate without a job description
- [ ] User A cannot access User B's cover letters
- [ ] Failed generation sets status to `failed` with error message
- [ ] List page shows all user's cover letters with status indicators

---

## 8. Risks & Mitigations

| Risk | Impact | Mitigation |
| ---- | ------ | ---------- |
| LLM produces generic/boilerplate content | Letter feels impersonal, defeats purpose | Detailed prompt with specific resume data + JD keywords; temperature 0.5 for natural writing |
| LLM fabricates qualifications not in resume | User submits dishonest letter | Prompt explicitly constrains to resume data; user reviews before exporting |
| Letter too long (>1 page) | Poor presentation | Token budget in prompt (400 words max); truncation warning if exceeded |
| Letter too short (<200 words) | Feels incomplete | Prompt minimum length guidance; if too short, show warning with option to regenerate |
| Tone doesn't match selection | Inconsistent output | Include tone examples in system prompt; validate with manual testing |

---

## 9. References

- docs/IDEA.md — "Cover letter" as API output
- docs/features/05-jd-tailoring/trd.md — JD infrastructure (reused)
- docs/features/04-resume-export/trd.md — Client-side PDF export pattern (reused)
- docs/llm-integration.md — LLM prompt architecture and queue flow
