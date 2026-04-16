# Test Checklist: Resume PDF Preview & Export

---

## Template Rendering

### Clean Template
- [ ] Personal info renders as header (name, email, phone, location, links)
- [ ] Summary section renders as paragraph text
- [ ] Experience items show company, title, dates, location, bullets
- [ ] Education items show institution, degree, field, dates, GPA
- [ ] Skills render as categorized groups
- [ ] Projects show name, description, technologies, bullets
- [ ] Certifications show name, issuer, date
- [ ] Languages show name and proficiency
- [ ] Awards show name, issuer, date, description
- [ ] Sections render in correct order (matching `order` field)
- [ ] Empty optional fields don't leave blank lines or placeholders
- [ ] Page breaks work correctly — no content cut off mid-section

### Modern Template
- [ ] Visually distinct from Clean (accent colors, different layout)
- [ ] All section types render correctly (same coverage as Clean)
- [ ] Accent color applies consistently

### Both Templates
- [ ] PDF text is selectable (not rasterized) — ATS compatible
- [ ] Standard fonts render correctly (Helvetica)
- [ ] Special characters render (accents, common symbols)
- [ ] Single-page resume fits on one page with correct margins
- [ ] Two-page resume breaks pages correctly
- [ ] Missing sections are skipped (no empty section blocks)

---

## PDF Preview

- [ ] PDFViewer displays the rendered PDF in an iframe
- [ ] Preview shows loading spinner while PDF compiles
- [ ] Preview updates when template selection changes
- [ ] Error boundary catches render failures and shows user-friendly message
- [ ] Preview does not render on server (SSR disabled via dynamic import)
- [ ] Export page loads without hydration errors

---

## Download

- [ ] Download button generates a blob from the current template
- [ ] Downloaded file is a valid, viewable PDF
- [ ] Filename follows pattern: `{resume_title}_{template}.pdf`
- [ ] Special characters in title are sanitized in filename
- [ ] Download button is disabled while PDF is compiling
- [ ] Download button shows "Preparing PDF..." state during blob creation
- [ ] Download works on Chrome
- [ ] Download works on Firefox
- [ ] Download works on Safari (desktop)
- [ ] Download works on Safari (iOS) — or shows appropriate fallback

---

## Template Picker

- [ ] Shows both template options (Clean, Modern)
- [ ] Selected template is visually highlighted
- [ ] Default selection is Clean
- [ ] Switching template updates the preview
- [ ] Template selection persists during the session

---

## Edge Cases

- [ ] Resume with 0 sections shows empty state, disables download
- [ ] Resume with only personal_info section renders header-only PDF
- [ ] Very long resume (10+ experience items) renders with page breaks
- [ ] Resume in `parsing` status shows "still processing" message
- [ ] Resume in `failed` status shows error message
- [ ] Rapid template switching doesn't cause render errors
- [ ] Network error loading export page chunk shows retry message

---

## Integration

- [ ] Full flow: navigate to export → preview loads → switch template → download PDF
- [ ] Resume data matches what's shown in the editor (no stale data)
- [ ] Protected route — redirects to login if unauthenticated
- [ ] Another user's resume returns 403 (from API, before render)
