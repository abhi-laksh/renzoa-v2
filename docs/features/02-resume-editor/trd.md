# TRD: Resume Editor

**Date:** 2026-04-16
**Status:** Draft
**Author:** Renzoa Team
**Priority:** High

---

## 1. Problem Statement

After parsing, users need to review, correct, and enhance their structured resume data. The editor must be minimal, intuitive, and support inline editing of text fields plus drag-and-drop reordering of sections. This is the primary workspace where users interact with their resume before exporting or tailoring.

---

## 2. Current State

- Feature 01 (Upload & Parsing) provides structured sections in `resume_sections` table
- No editor UI or section update API exists
- Mantine UI and dnd-kit/react-beautiful-dnd are available for the FE component kit

---

## 3. Implementation Plan

### 3.1 Backend — Section CRUD

- **Update section data**: PATCH endpoint to update a single section's `data` JSON
- **Reorder sections**: PATCH endpoint to bulk-update `order` values
- **Add section**: POST to create a new empty section of a given type
- **Delete section**: DELETE to remove a section
- **Update resume title**: PATCH on resume metadata

All mutations validate the `data` field against type-specific Zod schemas (e.g., experience items must have `company`, `title`, `startDate`).

### 3.2 Frontend — Editor UI

- **Section list**: Vertical list of collapsible section cards, drag handle on left
- **Inline editing**: Click any text to edit in-place. Bullet points editable as a list.
- **Add section**: "+" button at bottom with section type picker
- **Delete section**: Trash icon on section header (with confirmation)
- **Auto-save**: Debounced save (1.5s after last keystroke) via React Query mutation. Visual indicator (saving / saved / error).
- **Personal info**: Form fields (name, email, phone, location, URLs)
- **Experience/Education/Projects**: Repeatable item cards within section. Add/remove/reorder items.
- **Skills**: Category groups with tag-style chips. Add/remove categories and items.

---

## 4. Files Summary

| Action | File | Change |
| ------ | ---- | ------ |
| Create | `apps/api/src/resume/section.route.ts` | Section CRUD endpoints |
| Create | `apps/api/src/resume/section.service.ts` | Section business logic |
| Create | `apps/api/src/resume/section.schema.ts` | Per-type Zod schemas for section data |
| Modify | `apps/api/src/resume/resume.route.ts` | Add PATCH for resume title |
| Create | `apps/web/src/app/resumes/[id]/edit/page.tsx` | Editor page |
| Create | `apps/web/src/components/editor/section-list.tsx` | Draggable section list |
| Create | `apps/web/src/components/editor/section-card.tsx` | Collapsible section with inline edit |
| Create | `apps/web/src/components/editor/personal-info-form.tsx` | Personal info fields |
| Create | `apps/web/src/components/editor/experience-section.tsx` | Experience items editor |
| Create | `apps/web/src/components/editor/education-section.tsx` | Education items editor |
| Create | `apps/web/src/components/editor/skills-section.tsx` | Skills category/tag editor |
| Create | `apps/web/src/components/editor/projects-section.tsx` | Projects items editor |
| Create | `apps/web/src/api-services/resume/` | API hooks and request functions |

---

## 6. Implementation Order

1. Section CRUD API endpoints + validation schemas
2. Resume title PATCH endpoint
3. Frontend API hooks (useUpdateSection, useReorderSections, useAddSection, useDeleteSection)
4. Editor page layout with section list
5. Section card component with collapsible content
6. Inline editing for each section type
7. Drag-and-drop reordering
8. Auto-save with debounce
9. Add/delete section flows

---

## 7. Verification Checklist

- [ ] Can edit any text field inline and see it persist after page refresh
- [ ] Can drag sections to reorder and order persists
- [ ] Can add a new empty section of any type
- [ ] Can delete a section with confirmation
- [ ] Can add/remove items within experience, education, projects
- [ ] Auto-save triggers after 1.5s of inactivity
- [ ] Saving indicator shows correct state (saving/saved/error)
- [ ] Invalid data (e.g., missing required fields) shows inline validation errors
- [ ] Mobile layout is usable (stacked, no drag on touch — fallback to move up/down buttons)

---

## 8. Risks & Mitigations

| Risk | Impact | Mitigation |
| ---- | ------ | ---------- |
| Auto-save race conditions (rapid edits) | Data loss or stale overwrites | Use optimistic updates + server timestamp for conflict detection; debounce saves |
| Drag-and-drop library bundle size | Larger FE bundle | Tree-shake; lazy-load editor page |
| Complex per-section-type validation | Maintenance burden | Single Zod discriminated union schema; share between FE and BE via types |
| Users accidentally delete sections | Data loss | Confirmation dialog + soft-delete with undo toast (30s window) |

---

## 9. References

- docs/features/01-resume-upload-parsing/api-contract.md — section data shapes
- docs/IDEA.md — "Clean, minimal editor (inline editing + section reordering)"
