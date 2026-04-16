# Test Checklist: Resume Editor

---

## Backend

### Update Section
- [ ] Valid data update returns 200 with updated section
- [ ] Invalid data (missing required field) returns 400 with field-level errors
- [ ] Wrong section type schema (e.g., experience data on skills section) returns 400
- [ ] Non-existent section ID returns 404
- [ ] Another user's section returns 403
- [ ] `updatedAt` timestamp changes after successful update

### Reorder Sections
- [ ] Valid reorder with all section IDs returns 200
- [ ] Missing a section ID in the array returns 400
- [ ] Extra/unknown section ID in the array returns 400
- [ ] Order values in DB match array index after reorder
- [ ] Another user's resume returns 403

### Add Section
- [ ] Creates section with correct type and default empty data
- [ ] New section gets order = max(existing orders) + 1
- [ ] Adding duplicate `personal_info` returns 400 `DUPLICATE_SECTION`
- [ ] Adding duplicate `summary` returns 400 `DUPLICATE_SECTION`
- [ ] Adding second `experience` section is allowed (not singleton)
- [ ] Invalid section type returns 400

### Delete Section
- [ ] Deletes section from DB
- [ ] Remaining sections' order values are re-normalized
- [ ] Non-existent section returns 404
- [ ] Another user's section returns 403

### Update Resume Title
- [ ] Valid title returns 200
- [ ] Empty title returns 400
- [ ] Title over 100 chars returns 400

---

## Frontend

### Editor Layout
- [ ] Page loads with all sections in correct order
- [ ] Each section shows correct header (type label)
- [ ] Sections are collapsible (click header to toggle)
- [ ] Protected route — redirects to login if unauthenticated

### Inline Editing
- [ ] Clicking text field makes it editable
- [ ] Editing triggers auto-save after 1.5s debounce
- [ ] "Saving..." indicator appears during save
- [ ] "Saved" indicator appears after successful save
- [ ] "Error" indicator appears on save failure with retry option
- [ ] Pressing Escape reverts unsaved changes in active field

### Drag and Drop
- [ ] Drag handle visible on each section
- [ ] Dragging reorders sections visually
- [ ] Drop triggers API call to persist new order
- [ ] Order persists after page refresh

### Add/Delete Section
- [ ] "Add section" button shows type picker dropdown
- [ ] Singleton types (personal_info, summary) hidden if already present
- [ ] New section appears at bottom of list
- [ ] Delete shows confirmation dialog
- [ ] After delete, section removed from UI without full page reload

### Experience/Education/Projects Items
- [ ] Can add new item within a section
- [ ] Can remove an item (with confirmation if section has data)
- [ ] Can edit all fields of an item inline
- [ ] Date fields use month/year picker
- [ ] "Current" toggle hides end date field

### Skills Section
- [ ] Can add/remove skill categories
- [ ] Can add/remove individual skills within a category
- [ ] Skills display as removable chips/tags
- [ ] Can type to add new skill (Enter to confirm)

### Resume Title
- [ ] Title is editable inline at the top of the editor
- [ ] Changes auto-save like section edits
