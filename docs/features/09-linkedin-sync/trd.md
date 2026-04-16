# TRD: LinkedIn Profile Sync

**Date:** 2026-04-16
**Status:** Draft
**Author:** Renzoa Team
**Priority:** Low (Post-MVP)

---

## 1. Problem Statement

Users maintain their professional experience on LinkedIn but manually duplicating that data into a resume is tedious. The system should allow users to import their LinkedIn data to auto-populate a structured resume, eliminating manual data entry.

---

## 2. Current State

- Resume upload and parsing exists (Feature 01) with `sourceType` field supporting `upload | linkedin | manual`
- Resume sections schema supports all standard section types
- No LinkedIn integration exists
- LinkedIn's official API provides very limited profile data for most apps

---

## 3. Implementation Plan

### 3.1 LinkedIn API Limitations

LinkedIn's official API (via OAuth) is restrictive:
- Basic profile (name, headline, photo) requires `r_liteprofile` scope
- Full profile data (positions, education, skills) requires `r_fullprofile` — restricted to select partners
- Scraping LinkedIn profiles violates their Terms of Service

### 3.2 MVP Approach: LinkedIn Data Export

LinkedIn allows users to export their own data: **Settings > Data Privacy > Get a copy of your data**.

This produces a ZIP file containing CSV files:
- `Positions.csv` — Work experience
- `Education.csv` — Education history
- `Skills.csv` — Skills list
- `Profile.csv` — Basic profile info (name, headline, summary)
- `Languages.csv` — Languages spoken
- `Certifications.csv` — Professional certifications
- Other files (connections, messages, etc.) — ignored

**User flow:**
1. User goes to LinkedIn and exports their data (instructions provided in UI)
2. User uploads the ZIP file to Renzoa
3. System extracts and parses the relevant CSV files
4. Maps LinkedIn data to resume sections
5. Creates a new resume with `sourceType: "linkedin"`

### 3.3 Data Mapping

| LinkedIn CSV | Resume Section | Mapping |
| ------------ | -------------- | ------- |
| `Profile.csv` | `personal_info` | First Name + Last Name → fullName, Headline → ignored (use summary instead) |
| `Profile.csv` | `summary` | Summary → text |
| `Positions.csv` | `experience` | Company Name, Title, Started On, Finished On, Description → items array |
| `Education.csv` | `education` | School Name, Degree Name, Start Date, End Date, Notes → items array |
| `Skills.csv` | `skills` | Skill Name → flat list, grouped into single "Skills" category |
| `Languages.csv` | `languages` | Language Name, Proficiency → items array |
| `Certifications.csv` | `certifications` | Name, Authority, Started On, Finished On → items array |

### 3.4 Parsing Flow

1. Client uploads ZIP via multipart form
2. API validates file (must be ZIP, max 50MB)
3. Extract ZIP in memory (Workers compatible — use a streaming ZIP library)
4. Identify and parse relevant CSV files
5. Map parsed data to resume section schemas
6. Create `resumes` row with `sourceType: "linkedin"`, status `parsed` (no LLM needed)
7. Create `resume_sections` rows for each mapped section
8. Return the new resume ID

This can be synchronous (no queue needed) since CSV parsing is fast.

### 3.5 LinkedIn Export Format Handling

- LinkedIn changes CSV column names occasionally — use flexible column matching (case-insensitive, handle common variations)
- Some fields may be empty — create sections only when data exists
- Date formats vary (`Jan 2020`, `2020`, `01/2020`) — parse flexibly with date-fns or manual parsing
- Description field in `Positions.csv` may contain plain text or basic formatting — store as-is, clean up in editor

### 3.6 Auto-Update (Post-MVP)

For MVP, auto-update is manual: user re-exports and re-uploads. Future options:
- Detect changes between new upload and existing resume → show diff
- Merge new data into existing resume rather than creating a new one
- LinkedIn OAuth integration if full profile API access becomes available

---

## 4. Files Summary

| Action | File | Change |
| ------ | ---- | ------ |
| Create | `apps/api/src/linkedin/linkedin.route.ts` | Upload endpoint |
| Create | `apps/api/src/linkedin/linkedin.service.ts` | ZIP extraction, CSV parsing, mapping orchestration |
| Create | `apps/api/src/linkedin/linkedin.parser.ts` | CSV parsing for each LinkedIn file type |
| Create | `apps/api/src/linkedin/linkedin.mapper.ts` | LinkedIn data → resume section mapping |
| Create | `apps/api/src/linkedin/linkedin.schema.ts` | Zod schemas for parsed LinkedIn data |
| Create | `apps/api/src/linkedin/linkedin.types.ts` | TypeScript types |
| Modify | `apps/api/src/resume/resume.service.ts` | Support creating resume from LinkedIn data |
| Create | `apps/web/src/components/linkedin/import-form.tsx` | Upload form with instructions |
| Create | `apps/web/src/components/linkedin/import-instructions.tsx` | Step-by-step LinkedIn export guide |
| Modify | `apps/web/src/app/resumes/new/page.tsx` | Add LinkedIn import option alongside PDF upload |
| Create | `apps/web/src/api-services/linkedin/` | API hooks and request functions |

---

## 6. Implementation Order

1. Research LinkedIn data export format (download a sample export)
2. CSV parser for each relevant file type
3. Data mapper (LinkedIn → resume sections)
4. Upload endpoint accepting ZIP files
5. ZIP extraction and CSV identification
6. Integration with resume creation service
7. Frontend import form with instructions
8. LinkedIn export instructions component
9. Testing with real LinkedIn exports

---

## 7. Verification Checklist

- [ ] Uploading a valid LinkedIn ZIP creates a new resume with `sourceType: "linkedin"`
- [ ] Positions mapped correctly to experience section (company, title, dates, bullets)
- [ ] Education mapped correctly (institution, degree, dates)
- [ ] Skills mapped to skills section
- [ ] Profile summary mapped to summary section
- [ ] Personal info extracted (name at minimum)
- [ ] Certifications and languages mapped when present
- [ ] Missing CSV files handled gracefully (create only sections with data)
- [ ] Invalid ZIP rejected with clear error message
- [ ] Non-LinkedIn ZIP (wrong CSV structure) rejected with helpful message
- [ ] Date formats parsed correctly across variations
- [ ] Empty fields don't create broken sections
- [ ] New resume appears in user's resume list
- [ ] User can edit the imported resume in the editor (Feature 02)

---

## 8. Risks & Mitigations

| Risk | Impact | Mitigation |
| ---- | ------ | ---------- |
| LinkedIn changes export format (column names, file structure) | Parser breaks | Flexible column matching (case-insensitive, known variations). Log warnings for unknown columns. Version detection if possible. |
| ZIP extraction in Workers runtime | Memory/CPU limits | Process in streaming fashion. LinkedIn exports are small (typically < 5MB). Set 50MB hard limit. |
| Incomplete LinkedIn profile (user only has basic info) | Sparse resume | Create only sections with data. Show note: "Complete your resume by adding missing sections in the editor." |
| Users upload non-LinkedIn ZIPs | Confusing errors | Validate expected CSV files exist in ZIP. Return clear error: "This doesn't appear to be a LinkedIn data export. Please follow the instructions to download your data from LinkedIn." |
| Date parsing fails on unexpected formats | Wrong dates in resume | Fallback to raw string if parsing fails. User can correct in editor. |
| Privacy concerns about uploading LinkedIn data | User hesitation | All data stays in user's account. No third-party sharing. ZIP is processed and discarded (not stored in R2). |

---

## 9. References

- docs/IDEA.md — "Auto-sync and update from LinkedIn"
- docs/features/01-resume-upload-parsing/trd.md — Resume creation flow (reused)
- [LinkedIn Data Export Help](https://www.linkedin.com/help/linkedin/answer/a1339364)
