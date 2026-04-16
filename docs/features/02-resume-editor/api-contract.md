# API Contract: Resume Editor

All endpoints require auth: `Cookie: better-auth.session_token`

---

## 1. Update Resume Title

**PATCH** `/resumes/:id`

**Request Body:**

```json
{
  "title": "My Updated Resume"
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| title | string | Yes | 1–100 chars |

**Response — 200 OK:**

```json
{
  "data": {
    "id": "res_abc123",
    "title": "My Updated Resume",
    "updatedAt": "2026-04-16T12:00:00.000Z"
  }
}
```

---

## 2. Update Section Data

**PATCH** `/resumes/:resumeId/sections/:sectionId`

**Request Body:**

```json
{
  "data": {
    "items": [
      {
        "company": "Acme Corp",
        "title": "Senior Engineer",
        "location": "San Francisco, CA",
        "startDate": "2022-01",
        "endDate": null,
        "current": true,
        "bullets": ["Led migration...", "Mentored team..."]
      }
    ]
  }
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| data | object | Yes | Must match Zod schema for the section's `type` |

**Response — 200 OK:**

```json
{
  "data": {
    "id": "sec_003",
    "type": "experience",
    "order": 2,
    "data": { "...updated data..." },
    "updatedAt": "2026-04-16T12:00:00.000Z"
  }
}
```

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 400 | `VALIDATION_ERROR` | Data doesn't match section type schema |
| 403 | `FORBIDDEN` | Resume belongs to another user |
| 404 | `NOT_FOUND` | Resume or section not found |

---

## 3. Reorder Sections

**PATCH** `/resumes/:resumeId/sections/reorder`

**Request Body:**

```json
{
  "order": ["sec_001", "sec_003", "sec_002", "sec_004", "sec_005"]
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| order | string[] | Yes | Array of all section IDs in desired order |

**Response — 200 OK:**

```json
{
  "data": { "reordered": true }
}
```

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 400 | `INVALID_ORDER` | Missing section IDs or includes unknown IDs |
| 403 | `FORBIDDEN` | Resume belongs to another user |

---

## 4. Add Section

**POST** `/resumes/:resumeId/sections`

**Request Body:**

```json
{
  "type": "certifications",
  "data": {
    "items": []
  }
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| type | string | Yes | One of: `personal_info`, `summary`, `experience`, `education`, `skills`, `projects`, `certifications`, `languages`, `awards` |
| data | object | No | Initial data; defaults to empty structure for type |

**Response — 201 Created:**

```json
{
  "data": {
    "id": "sec_008",
    "type": "certifications",
    "order": 7,
    "data": { "items": [] },
    "createdAt": "2026-04-16T12:00:00.000Z"
  }
}
```

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 400 | `DUPLICATE_SECTION` | `personal_info` or `summary` already exists (singleton sections) |
| 400 | `INVALID_SECTION_TYPE` | Unknown section type |

---

## 5. Delete Section

**DELETE** `/resumes/:resumeId/sections/:sectionId`

**Response — 200 OK:**

```json
{
  "data": { "deleted": true }
}
```

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 403 | `FORBIDDEN` | Resume belongs to another user |
| 404 | `NOT_FOUND` | Section not found |
