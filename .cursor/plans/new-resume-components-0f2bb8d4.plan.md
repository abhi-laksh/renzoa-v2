<!-- 0f2bb8d4-1c1b-4770-82d6-c188cf6b04bb 9c96bf1b-871c-4a2c-b063-e015d0c4f359 -->
# New Resume Creation Component System

## Structure

Create `/home/abhi/monorepo/multi-lang-monorepo/apps/web-v2/src/components/new-resume/` folder with the following files:

### 1. Main Component
- **box-options.tsx** - Main container managing state and view switching between grid and form views

### 2. Grid Buttons Component
- **option-buttons.tsx** - Renders 2x2 responsive grid of 4 square buttons with icons

### 3. Form Components (separate files)
- **create-from-pdf.tsx** - Uses FileDnD component from ui/file-dnd.tsx
- **create-from-linkedin.tsx** - Input with embedded button (matches resume-starter.tsx styling, label left-aligned)
- **create-from-role.tsx** - Input with embedded button (matches resume-starter.tsx styling, label left-aligned)
- **create-from-existing.tsx** - Placeholder component with text for future implementation

### 4. Icons
Add to `/home/abhi/monorepo/multi-lang-monorepo/apps/web-v2/src/lib/icons.ts`:
- PDF_ICON (for PDF upload)
- LINKEDIN_ICON (for LinkedIn)
- ROLE_ICON (for Role)
- EXISTING_RESUME_ICON (for existing resume)

### 5. Integration
Update `/home/abhi/monorepo/multi-lang-monorepo/apps/web-v2/src/app/(protected)/resume/new/page.tsx` to use BoxOptions component

## Key Implementation Details

**State Management in box-options.tsx:**
- Track current view: "grid" | "pdf" | "linkedin" | "role" | "existing"
- Handle view switching when buttons clicked
- Render OptionButtons when view is "grid"
- Render appropriate form component with back button otherwise

**Grid Layout (option-buttons.tsx):**
- Responsive: 2x1 on mobile, 2x2 on larger screens
- Square aspect ratio buttons
- Centered on page
- Icons from Iconify using Icon component

**Form Components:**
- Each includes back button to return to grid
- create-from-pdf: Uses FileDnD with PDF accept prop
- create-from-linkedin/role: Match resume-starter.tsx lines 50-74 exactly (Label left-aligned, Input with absolute positioned Button)
- create-from-existing: Simple placeholder with text

**Styling:**
- Follow memory preferences: double quotes, multi-line formatting, size="sm" for buttons
- Use existing UI components (Button, Input, Label from ui/)
- Consistent spacing and alignment


### To-dos

- [ ] Create new-resume folder and icon definitions
- [ ] Build option-buttons.tsx with 2x2 responsive grid
- [ ] Build all 4 form components (PDF, LinkedIn, Role, Existing)
- [ ] Build box-options.tsx with state management and view switching
- [ ] Update resume/new/page.tsx to use BoxOptions