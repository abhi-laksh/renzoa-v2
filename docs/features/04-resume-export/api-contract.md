# API Contract: Resume PDF Preview & Export

---

## Architecture: Client-Side Only

PDF export is entirely client-side using `@react-pdf/renderer`. There are **no dedicated export API endpoints**. The only API call is the existing resume detail endpoint from Feature 01.

---

## Data Source

**GET** `/resumes/:id`

This endpoint (documented in Feature 01's api-contract.md) returns the full resume with all sections. The export page fetches this data and passes it to the PDF template component.

See: `docs/features/01-resume-upload-parsing/api-contract.md` — Section 3 (Get Resume Detail)

---

## Client-Side Component Interfaces

### Template Component Props

Every PDF template component accepts the same props:

```typescript
interface ResumeTemplateProps {
  resume: {
    id: string;
    title: string;
    sections: ResumeSection[];
  };
}

interface ResumeSection {
  id: string;
  type: SectionType;
  order: number;
  data: Record<string, unknown>; // Typed per section type
}

type SectionType =
  | "personal_info"
  | "summary"
  | "experience"
  | "education"
  | "skills"
  | "projects"
  | "certifications"
  | "languages"
  | "awards";
```

### Template Registry

```typescript
interface TemplateOption {
  id: string;          // "clean" | "modern"
  name: string;        // Display name
  description: string; // Brief description
  component: React.FC<ResumeTemplateProps>;
}
```

### Download Function

```typescript
async function downloadResumePdf(
  resume: ResumeTemplateProps["resume"],
  template: TemplateOption,
): Promise<void>
// Renders PDF to blob via pdf().toBlob(), creates download link
```

---

## Section Data Shapes

Section `data` schemas are defined in Feature 01's api-contract.md (Get Resume Detail response). The export templates consume these directly:

- `personal_info` → `{ fullName, email, phone, location, linkedinUrl, portfolioUrl }`
- `summary` → `{ text }`
- `experience` → `{ items: [{ company, title, location, startDate, endDate, current, bullets }] }`
- `education` → `{ items: [{ institution, degree, field, startDate, endDate, gpa }] }`
- `skills` → `{ categories: [{ name, items }] }`
- `projects` → `{ items: [{ name, description, url, technologies, bullets }] }`
- `certifications` → `{ items: [{ name, issuer, date, url }] }`
- `languages` → `{ items: [{ name, proficiency }] }`
- `awards` → `{ items: [{ name, issuer, date, description }] }`
