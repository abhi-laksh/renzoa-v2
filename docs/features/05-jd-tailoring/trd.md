# TRD: JD-Based Resume Tailoring

**Date:** 2026-04-16
**Status:** Draft
**Author:** Renzoa Team
**Priority:** High

---

## 1. Problem Statement

Generic resumes get filtered out by ATS and ignored by recruiters. Users need to tailor their resume for each job application — matching keywords, emphasizing relevant experience, and reframing achievements. This is time-consuming and most users don't know what to change. The system should automate this entirely.

---

## 2. Current State

- Structured resume data available (Features 01 + 02)
- Analysis infrastructure exists (Feature 03)
- PDF export exists (Feature 04)
- No job description storage or tailoring logic exists
- Queue infrastructure ready for LLM-heavy processing

---

## 3. Implementation Plan

### 3.1 Database Schema

**job_descriptions**
- `id` (text, PK)
- `user_id` (text, FK → users.id)
- `title` (text) — job title
- `company` (text, nullable)
- `raw_text` (text) — full JD text
- `source_url` (text, nullable) — if pasted from URL
- `parsed_data` (text, JSON) — `{ requirements, responsibilities, keywords, experienceLevel, skills }`
- `created_at` (integer, epoch ms)

**tailored_resumes**
- `id` (text, PK)
- `resume_id` (text, FK → resumes.id) — source resume
- `job_description_id` (text, FK → job_descriptions.id)
- `status` (text) — `pending | tailoring | completed | failed`
- `match_score` (integer, nullable) — 0–100, how well the tailored version matches the JD
- `changes` (text, JSON) — array of `{ sectionId, type, field, original, tailored, reason }`
- `created_at` (integer, epoch ms)

### 3.2 Tailoring Flow

1. User pastes JD text or a job URL
2. If URL: scrape page content, extract JD text (via cheerio/linkedom)
3. Parse JD with LLM → extract requirements, keywords, skills
4. Store in `job_descriptions`
5. Enqueue tailoring job with `resume_id` + `job_description_id`
6. Queue consumer:
   - Compare resume sections against parsed JD
   - Generate tailored versions of relevant sections (summary, experience bullets, skills)
   - Calculate match score
   - Store changes in `tailored_resumes`
7. User reviews changes (diff view) and can accept/reject each
8. Accepted changes create a new "tailored" copy of the resume (or modify in-place — user's choice)

### 3.3 What Gets Tailored

- **Summary**: Rewritten to emphasize relevant experience for the role
- **Experience bullets**: Reframed to highlight relevant skills/technologies mentioned in JD
- **Skills section**: Reordered to prioritize JD-mentioned skills; suggest missing skills if user has them
- **Section order**: May suggest moving most relevant sections up

### 3.4 URL Scraping

- Accept common job board URLs (LinkedIn, Indeed, Glassdoor, Lever, Greenhouse, company career pages)
- Fetch page HTML, extract main content area
- Strip navigation, ads, related jobs
- If extraction fails, ask user to paste raw text instead

---

## 4. Files Summary

| Action | File | Change |
| ------ | ---- | ------ |
| Modify | `apps/api/src/db/schema.ts` | Add `job_descriptions`, `tailored_resumes` tables |
| Create | `apps/api/src/tailoring/tailoring.route.ts` | Tailoring endpoints |
| Create | `apps/api/src/tailoring/tailoring.service.ts` | Orchestration, LLM calls |
| Create | `apps/api/src/tailoring/tailoring.repository.ts` | DB queries |
| Create | `apps/api/src/tailoring/tailoring.schema.ts` | Zod schemas |
| Create | `apps/api/src/tailoring/jd-parser.ts` | JD text parsing via LLM |
| Create | `apps/api/src/tailoring/url-scraper.ts` | Job URL content extraction |
| Create | `apps/api/src/queue/handlers/tailor-resume.ts` | Queue handler |
| Create | `apps/web/src/app/resumes/[id]/tailor/page.tsx` | Tailoring page |
| Create | `apps/web/src/components/tailoring/jd-input.tsx` | JD text/URL input form |
| Create | `apps/web/src/components/tailoring/changes-review.tsx` | Diff review with accept/reject |
| Create | `apps/web/src/components/tailoring/match-score.tsx` | Match score display |

---

## 6. Implementation Order

1. DB schema for `job_descriptions` and `tailored_resumes`
2. JD input endpoints (paste text, paste URL)
3. URL scraper utility
4. JD parsing via LLM (extract requirements, keywords)
5. Tailoring queue handler (compare resume vs JD, generate changes)
6. Tailoring API endpoints (trigger, get result)
7. Frontend JD input form
8. Changes review UI (diff view with accept/reject)
9. Apply accepted changes (create tailored copy or modify in-place)
10. Match score display

---

## 7. Verification Checklist

- [ ] Pasting JD text creates a `job_descriptions` record with parsed data
- [ ] Pasting a job URL scrapes and extracts JD text
- [ ] Tailoring produces relevant changes (summary rewrite, bullet reframes)
- [ ] Match score reflects alignment between resume and JD
- [ ] Each change shows original vs tailored with reason
- [ ] Accepting changes creates a tailored resume copy
- [ ] Rejecting all changes leaves original untouched
- [ ] Cannot tailor an unparsed resume
- [ ] URL scraping fails gracefully with "paste text instead" fallback

---

## 8. Risks & Mitigations

| Risk | Impact | Mitigation |
| ---- | ------ | ---------- |
| URL scraping blocked by job boards (anti-bot) | Can't extract JD from URL | Always offer manual text paste as primary option; URL is convenience |
| LLM over-tailors (fabricates experience) | User submits dishonest resume | Never add experience user doesn't have; only reframe existing content; show clear diffs |
| Tailoring takes long (2 LLM calls: parse JD + tailor) | User waits | Async queue; parse JD and tailor in sequence within single job |
| JD text is very short or vague | Poor tailoring output | Detect low-quality JD; warn user; still produce best-effort output |

---

## 9. References

- docs/IDEA.md — "Generate outputs from JD or job URL: Tailored resume"
- docs/features/01-resume-upload-parsing/api-contract.md — section data shapes
