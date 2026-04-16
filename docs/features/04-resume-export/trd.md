# TRD: Resume PDF Preview & Export

**Date:** 2026-04-16
**Status:** Draft
**Author:** Renzoa Team
**Priority:** High

---

## 1. Problem Statement

Users need to preview their resume as a clean, professional, ATS-friendly PDF and download it instantly. The system should render PDFs client-side using @react-pdf/renderer, providing a live preview that updates as data changes. No server-side generation infrastructure is needed.

---

## 2. Current State

- Structured resume data available after Features 01 + 02
- `GET /resumes/:id` returns full resume with all sections (Feature 01 API)
- No PDF rendering or export logic exists
- R2 is used for uploaded originals only — NOT for generated PDFs
- No queue consumer or DB table needed for export

---

## 3. Implementation Plan

### 3.1 Template System

Start with 2 templates for MVP:
1. **Clean** — Single column, minimal, ATS-optimized (default)
2. **Modern** — Subtle accent color, slightly more visual hierarchy

Templates are React components built with `@react-pdf/renderer` primitives (`Document`, `Page`, `View`, `Text`, `StyleSheet`). They live entirely in the web app.

### 3.2 Rendering Flow

1. User navigates to export page for a parsed resume
2. Frontend fetches resume data via `GET /resumes/:id` (existing endpoint)
3. Resume sections are passed to the selected template component
4. `<PDFViewer>` from @react-pdf/renderer renders a live preview in an iframe
5. User can switch templates and see the preview update immediately
6. Download via `pdf(<TemplateComponent />).toBlob()` → trigger browser download

All rendering happens in the browser. No API calls beyond fetching the resume data.

### 3.3 Database

**None.** No `resume_exports` table. No server-side state for exports. The resume data from `resumes` + `resume_sections` (Feature 01) is the only data source.

### 3.4 PDF Content Layout

Standard ATS-friendly structure:
- **Header**: Name, contact info (email, phone, location, links) — single line or two lines
- **Sections in order**: Rendered per `resume_sections` order
- **Typography**: Standard PDF fonts (Helvetica), 10-11pt body, 12-14pt headers
- **Margins**: 0.5–0.75 inch
- **Length**: Target 1 page for < 5 years experience, allow 2 pages

### 3.5 Preview UX

- Split-pane layout on the export page: template picker on left, live PDF preview on right
- Preview updates in real-time when template changes
- Loading spinner while @react-pdf/renderer compiles the PDF
- Download button triggers blob creation and file save dialog

### 3.6 SSR Compatibility

@react-pdf/renderer uses browser APIs and cannot render server-side. The export page and all PDF components must be loaded with `dynamic(() => import(...), { ssr: false })` in Next.js.

---

## 4. Files Summary

| Action | File | Change |
| ------ | ---- | ------ |
| Create | `apps/web/src/components/export/pdf-preview.tsx` | PDFViewer wrapper with loading state |
| Create | `apps/web/src/components/export/pdf-download.tsx` | Download button using pdf().toBlob() |
| Create | `apps/web/src/components/export/template-picker.tsx` | Template selection UI |
| Create | `apps/web/src/components/export/templates/clean.tsx` | Clean template — React PDF component |
| Create | `apps/web/src/components/export/templates/modern.tsx` | Modern template — React PDF component |
| Create | `apps/web/src/components/export/templates/shared/header.tsx` | Shared header (name, contact info) |
| Create | `apps/web/src/components/export/templates/shared/section-renderer.tsx` | Section type → PDF element mapping |
| Create | `apps/web/src/components/export/templates/shared/styles.ts` | Shared StyleSheet definitions |
| Create | `apps/web/src/components/export/templates/shared/types.ts` | Template prop types |
| Create | `apps/web/src/app/resumes/[id]/export/page.tsx` | Export page with template picker + preview |

---

## 6. Implementation Order

1. Install `@react-pdf/renderer` in apps/web
2. Shared types and styles for templates
3. Shared section renderer (maps section type → PDF elements)
4. Shared header component (personal info)
5. Clean template component
6. PDF preview component with `<PDFViewer>`
7. Download button component
8. Export page with template picker
9. Modern template
10. Test across browsers (Chrome, Firefox, Safari)

---

## 7. Verification Checklist

- [ ] Clean template renders all section types correctly
- [ ] Modern template renders with distinct visual style
- [ ] PDF text is selectable (not an image) — ATS compatible
- [ ] Preview displays in the browser without server calls
- [ ] Preview updates when switching templates
- [ ] Download produces a valid, viewable PDF file
- [ ] Downloaded filename includes resume title and template name
- [ ] Page breaks work correctly for long resumes (no content cut-off)
- [ ] Special characters (accents, symbols, Unicode) render correctly
- [ ] Export page loads correctly with `ssr: false` dynamic import
- [ ] Works on Chrome, Firefox, and Safari
- [ ] Loading state shown while PDF compiles
- [ ] Empty sections are skipped (no blank sections in PDF)
- [ ] Missing optional fields don't leave blank placeholders

---

## 8. Risks & Mitigations

| Risk | Impact | Mitigation |
| ---- | ------ | ---------- |
| @react-pdf/renderer bundle size (~300KB) | Larger initial page load | Lazy-load export page with dynamic import; only loaded when user visits export |
| Browser memory for very large resumes | Slow render or crash on mobile | Limit to 2 pages; show warning for very long content |
| Font rendering differences across browsers | Inconsistent appearance | Use standard PDF fonts (Helvetica) embedded by @react-pdf/renderer |
| SSR incompatibility with Next.js | Build errors or hydration mismatch | Dynamic import with `ssr: false` for all PDF components |
| Popup blocker interfering with blob download | Download silently fails | Use `<a>` tag with blob URL and `download` attribute instead of `window.open` |
| @react-pdf/renderer API changes | Breaking updates | Pin version in package.json; test on upgrade |

---

## 9. References

- [@react-pdf/renderer docs](https://react-pdf.org/)
- docs/features/01-resume-upload-parsing/api-contract.md — section data shapes (data source)
- docs/IDEA.md — "Generate updated resume"
