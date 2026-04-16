# Test Checklist: LinkedIn Profile Sync

---

## Backend

### Upload & Validation
- [ ] Valid LinkedIn ZIP creates resume with status `parsed` and `sourceType: "linkedin"`
- [ ] Non-ZIP file returns 400 `INVALID_FILE_TYPE`
- [ ] ZIP over 50MB returns 400 `FILE_TOO_LARGE`
- [ ] Non-LinkedIn ZIP (no expected CSVs) returns 400 `INVALID_LINKEDIN_EXPORT`
- [ ] Corrupted ZIP returns 400 `PARSE_FAILED`
- [ ] Unauthenticated request returns 401

### CSV Parsing
- [ ] Profile.csv → personal_info section (name) + summary section (summary text)
- [ ] Positions.csv → experience section with correct company, title, dates, bullets
- [ ] Education.csv → education section with institution, degree, field, dates
- [ ] Skills.csv → skills section with all skills listed
- [ ] Languages.csv → languages section
- [ ] Certifications.csv → certifications section
- [ ] Missing CSV files → corresponding sections skipped, warnings in response
- [ ] Empty description fields → experience items created without bullets
- [ ] Multiple date formats parsed correctly (2020, Jan 2020, 01/2020)
- [ ] Current positions have `current: true` and `endDate: null`
- [ ] Unicode characters preserved correctly

### Resume Creation
- [ ] New resume created with all mapped sections
- [ ] Section order follows standard: personal_info, summary, experience, education, skills, ...
- [ ] `sectionsCreated` in response lists only sections that were actually created
- [ ] `warnings` lists any non-fatal issues encountered
- [ ] Resume title defaults to "{Name}'s LinkedIn Resume" when not provided
- [ ] Custom title used when provided
- [ ] ZIP file is NOT stored in R2 (processed in memory only)

### Integration
- [ ] Created resume appears in `GET /resumes` list
- [ ] Created resume sections accessible via `GET /resumes/:id`
- [ ] Resume editable in editor (Feature 02 compatibility)
- [ ] Resume exportable as PDF (Feature 04 compatibility)

---

## Frontend

### Import Form
- [ ] Upload area accepts ZIP files only
- [ ] Shows file name and size after selection
- [ ] Upload button disabled during processing
- [ ] Shows progress/loading indicator during import
- [ ] Success → navigates to resume editor with imported data
- [ ] Error → shows toast with user-friendly message
- [ ] Drag-and-drop upload works

### Import Instructions
- [ ] Step-by-step guide for LinkedIn data export displayed
- [ ] Screenshots or clear descriptions for each step
- [ ] Link to LinkedIn data export settings page
- [ ] Collapsible/expandable instructions section

### Import Results
- [ ] Shows which sections were imported (from `sectionsCreated`)
- [ ] Shows warnings for any issues (from `warnings`)
- [ ] "Edit Resume" button navigates to editor
- [ ] Missing sections noted with "Add in editor" suggestion

### Integration in Resume Creation Flow
- [ ] "Import from LinkedIn" option visible alongside "Upload PDF"
- [ ] Clear distinction between the two import methods
- [ ] Protected route — redirects to login if unauthenticated
