# API Contract: JD-Based Resume Tailoring

All endpoints require auth: `Cookie: better-auth.session_token`

---

## 1. Submit Job Description (Text)

**POST** `/job-descriptions`

**Request Body:**

```json
{
  "title": "Senior Frontend Engineer",
  "company": "Acme Corp",
  "rawText": "We are looking for a Senior Frontend Engineer with 5+ years of experience in React..."
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| title | string | Yes | 1–200 chars |
| company | string | No | Max 100 chars |
| rawText | string | Yes | 100–20,000 chars |

**Response — 201 Created:**

```json
{
  "data": {
    "id": "jd_abc123",
    "title": "Senior Frontend Engineer",
    "company": "Acme Corp",
    "parsedData": {
      "requirements": [
        "5+ years React experience",
        "TypeScript proficiency",
        "Experience with design systems"
      ],
      "responsibilities": [
        "Lead frontend architecture decisions",
        "Mentor junior engineers"
      ],
      "keywords": ["React", "TypeScript", "Next.js", "design systems", "CI/CD"],
      "experienceLevel": "senior",
      "skills": ["React", "TypeScript", "Next.js", "Tailwind CSS", "Jest"]
    },
    "createdAt": "2026-04-16T16:00:00.000Z"
  }
}
```

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 400 | `JD_TOO_SHORT` | rawText under 100 chars |
| 400 | `JD_TOO_LONG` | rawText over 20,000 chars |

---

## 2. Submit Job Description (URL)

**POST** `/job-descriptions/from-url`

**Request Body:**

```json
{
  "url": "https://boards.greenhouse.io/acme/jobs/123456"
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| url | string | Yes | Valid HTTP(S) URL |

**Response — 201 Created:**

Same shape as endpoint 1. Title and company extracted from page content.

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 400 | `INVALID_URL` | Not a valid URL |
| 422 | `SCRAPE_FAILED` | Could not extract JD content from page |

---

## 3. Trigger Tailoring

**POST** `/resumes/:resumeId/tailor`

**Request Body:**

```json
{
  "jobDescriptionId": "jd_abc123"
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| jobDescriptionId | string | Yes | Must exist and belong to user |

**Response — 201 Created:**

```json
{
  "data": {
    "id": "tlr_xyz789",
    "resumeId": "res_abc123",
    "jobDescriptionId": "jd_abc123",
    "status": "pending",
    "createdAt": "2026-04-16T16:05:00.000Z"
  }
}
```

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 400 | `RESUME_NOT_PARSED` | Resume is not in `parsed` status |
| 404 | `NOT_FOUND` | Resume or JD not found |

---

## 4. Get Tailoring Result

**GET** `/resumes/:resumeId/tailoring/:tailoringId`

**Response — 200 OK:**

```json
{
  "data": {
    "id": "tlr_xyz789",
    "resumeId": "res_abc123",
    "jobDescriptionId": "jd_abc123",
    "status": "completed",
    "matchScore": 82,
    "changes": [
      {
        "id": "chg_001",
        "sectionId": "sec_002",
        "sectionType": "summary",
        "field": "text",
        "original": "Senior software engineer with 8 years of experience in backend systems...",
        "tailored": "Senior frontend engineer with 8 years of full-stack experience, specializing in React and TypeScript. Led design system initiatives and frontend architecture at scale.",
        "reason": "Reframed to emphasize frontend expertise and keywords from JD"
      },
      {
        "id": "chg_002",
        "sectionId": "sec_003",
        "sectionType": "experience",
        "field": "items[0].bullets[0]",
        "original": "Led migration of monolith to microservices",
        "tailored": "Led frontend migration from legacy jQuery to React/TypeScript, implementing component library used across 12 product surfaces",
        "reason": "Highlighted React/TypeScript experience matching JD requirements"
      },
      {
        "id": "chg_003",
        "sectionId": "sec_005",
        "sectionType": "skills",
        "field": "categories[0].items",
        "original": ["TypeScript", "Python", "Go"],
        "tailored": ["TypeScript", "React", "Next.js", "Python", "Go"],
        "reason": "Added React and Next.js from existing experience to match JD keywords"
      }
    ],
    "createdAt": "2026-04-16T16:05:00.000Z"
  }
}
```

---

## 5. Apply Tailoring Changes

**POST** `/resumes/:resumeId/tailoring/:tailoringId/apply`

**Request Body:**

```json
{
  "changeIds": ["chg_001", "chg_002"],
  "createCopy": true
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| changeIds | string[] | Yes | IDs of changes to apply |
| createCopy | boolean | No | Default `true`. If true, creates a new resume titled "[Original Title] — Tailored for [Company]". If false, modifies original in-place. |

**Response — 200 OK:**

```json
{
  "data": {
    "resumeId": "res_new456",
    "title": "John_Doe_Resume — Tailored for Acme Corp",
    "appliedChanges": 2,
    "skippedChanges": 1
  }
}
```

---

## 6. List User's Job Descriptions

**GET** `/job-descriptions`

**Query Params:**

| Param | Type | Default | Description |
| ----- | ---- | ------- | ----------- |
| page | number | 1 | Page number |
| limit | number | 20 | Items per page |

**Response — 200 OK:**

```json
{
  "data": [
    {
      "id": "jd_abc123",
      "title": "Senior Frontend Engineer",
      "company": "Acme Corp",
      "createdAt": "2026-04-16T16:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 5,
    "totalPages": 1
  }
}
```
