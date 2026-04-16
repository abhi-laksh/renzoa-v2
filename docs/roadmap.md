# Roadmap

**Date:** 2026-04-16
**Status:** Current

---

## Build Order

### Phase 0: Authentication — DONE

Google OAuth + OTP email login, session management, user CRUD.

**Delivered:**
- Google Sign-in via Better Auth
- Passwordless OTP email login
- Session cookie management
- User creation and lookup

---

### Phase 1: Resume Upload & Parsing (Feature 01)

Upload a PDF resume, extract text, structure it into typed sections via LLM.

**Depends on:** Phase 0 (auth)
**Delivers:** `resumes` + `resume_sections` tables, R2 file storage, queue consumer for parsing

---

### Phase 2: Resume Editor (Feature 02)

Review, correct, and enhance parsed resume data. Inline editing, drag-and-drop section reordering, auto-save.

**Depends on:** Phase 1 (structured resume data)
**Delivers:** Section CRUD API, editor UI, real-time auto-save

---

### Phase 3: Resume Analysis & ATS Scoring (Feature 03)

Automated scoring (ATS, completeness, impact), issue detection, and improvement suggestions.

**Depends on:** Phase 1 (structured resume data), Phase 2 (editor for applying suggestions)
**Delivers:** `resume_analyses` table, scoring queue handler, suggestion accept/reject flow

---

### Phase 4: Resume Export (Feature 04)

Client-side PDF preview and download using @react-pdf/renderer. Live preview updates as data changes. Multiple templates.

**Depends on:** Phase 2 (editable resume data)
**Delivers:** PDF template components, live preview, browser-based download

---

### Phase 5: JD-Based Resume Tailoring (Feature 05)

Paste a job description (text or URL), generate a tailored version of the resume with LLM.

**Depends on:** Phase 1 (resume data), Phase 2 (editor for reviewing changes)
**Delivers:** `job_descriptions` + `tailored_resumes` tables, JD parsing, tailoring queue handler, diff review UI

---

## MVP Exit Criteria

All of the following must be true before shipping:

- [ ] Features 01–05 are complete and deployed to production
- [ ] End-to-end flow works: sign in → upload PDF → view parsed resume → edit → analyze → export PDF
- [ ] JD tailoring flow works: paste JD → review changes → apply → export tailored PDF
- [ ] Auth works on both Google OAuth and OTP paths
- [ ] Mobile-responsive on all pages
- [ ] Error handling covers all user-facing failure modes
- [ ] Rate limiting active on upload, analysis, and tailoring endpoints
- [ ] No critical security issues (OWASP top 10 checked)

---

## Post-MVP

### Phase 6: Cover Letter Generation (Feature 06)

Generate a tailored cover letter from resume + JD. Editable, exportable as PDF.

**Depends on:** Phase 5 (JD infrastructure)

---

### Phase 7: Interview Preparation (Feature 07)

Generate likely interview questions and suggested answers based on resume + JD. Covers behavioral, technical, situational, and general categories.

**Depends on:** Phase 5 (JD infrastructure)

---

### Phase 8: Key Concepts & Topics (Feature 08)

Extract key technical concepts from a JD with brief explanations. Helps candidates prepare for domain-specific questions.

**Depends on:** Phase 5 (JD parsing)

---

### Phase 9: LinkedIn Profile Sync (Feature 09)

Import resume data from LinkedIn data export. Map LinkedIn sections to resume sections.

**Depends on:** Phase 1 (resume data model)

---

## Future Considerations

- User settings and preferences
- Payment plans (free tier limits, pro features)
- Team/enterprise features
- Analytics dashboard (resume views, application tracking)
- Multiple resume management and version history
- AI-powered resume writing from scratch (no upload needed)
