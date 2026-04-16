# API Contract: Resume Upload & Parsing

---

## 1. Upload Resume

**POST** `/resumes/upload`

| Field | Value |
| ----- | ----- |
| Auth | Required — `Cookie: better-auth.session_token` |
| Content-Type | `multipart/form-data` |

**Request Body (form-data):**

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| file | File (binary) | Yes | PDF only, max 5MB |
| title | string | No | Max 100 chars. Defaults to filename without extension |

**Response — 201 Created:**

```json
{
  "data": {
    "id": "res_abc123",
    "title": "John_Doe_Resume",
    "status": "parsing",
    "sourceType": "upload",
    "createdAt": "2026-04-16T10:00:00.000Z"
  }
}
```

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 400 | `INVALID_FILE_TYPE` | Not a PDF |
| 400 | `FILE_TOO_LARGE` | Exceeds 5MB |
| 401 | `UNAUTHORIZED` | No valid session |
| 429 | `RATE_LIMITED` | Too many uploads |

---

## 2. List Resumes

**GET** `/resumes`

| Field | Value |
| ----- | ----- |
| Auth | Required — `Cookie: better-auth.session_token` |

**Query Params:**

| Param | Type | Default | Description |
| ----- | ---- | ------- | ----------- |
| page | number | 1 | Page number |
| limit | number | 20 | Items per page (max 50) |
| status | string | — | Filter by status: `parsing`, `parsed`, `failed` |

**Response — 200 OK:**

```json
{
  "data": [
    {
      "id": "res_abc123",
      "title": "John_Doe_Resume",
      "status": "parsed",
      "sourceType": "upload",
      "createdAt": "2026-04-16T10:00:00.000Z",
      "updatedAt": "2026-04-16T10:01:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 3,
    "totalPages": 1
  }
}
```

---

## 3. Get Resume Detail

**GET** `/resumes/:id`

| Field | Value |
| ----- | ----- |
| Auth | Required — `Cookie: better-auth.session_token` |

**Path Params:**

| Param | Type | Description |
| ----- | ---- | ----------- |
| id | string | Resume ID |

**Response — 200 OK:**

```json
{
  "data": {
    "id": "res_abc123",
    "title": "John_Doe_Resume",
    "status": "parsed",
    "sourceType": "upload",
    "originalFileName": "John_Doe_Resume.pdf",
    "createdAt": "2026-04-16T10:00:00.000Z",
    "updatedAt": "2026-04-16T10:01:00.000Z",
    "sections": [
      {
        "id": "sec_001",
        "type": "personal_info",
        "order": 0,
        "data": {
          "fullName": "John Doe",
          "email": "john@example.com",
          "phone": "+1-555-0100",
          "location": "San Francisco, CA",
          "linkedinUrl": "https://linkedin.com/in/johndoe",
          "portfolioUrl": "https://johndoe.dev"
        }
      },
      {
        "id": "sec_002",
        "type": "summary",
        "order": 1,
        "data": {
          "text": "Senior software engineer with 8 years of experience..."
        }
      },
      {
        "id": "sec_003",
        "type": "experience",
        "order": 2,
        "data": {
          "items": [
            {
              "company": "Acme Corp",
              "title": "Senior Engineer",
              "location": "San Francisco, CA",
              "startDate": "2022-01",
              "endDate": null,
              "current": true,
              "bullets": [
                "Led migration of monolith to microservices, reducing deploy time by 60%",
                "Mentored team of 4 junior engineers"
              ]
            }
          ]
        }
      },
      {
        "id": "sec_004",
        "type": "education",
        "order": 3,
        "data": {
          "items": [
            {
              "institution": "UC Berkeley",
              "degree": "B.S.",
              "field": "Computer Science",
              "startDate": "2014-08",
              "endDate": "2018-05",
              "gpa": "3.8"
            }
          ]
        }
      },
      {
        "id": "sec_005",
        "type": "skills",
        "order": 4,
        "data": {
          "categories": [
            { "name": "Languages", "items": ["TypeScript", "Python", "Go"] },
            { "name": "Frameworks", "items": ["React", "Next.js", "Hono"] }
          ]
        }
      },
      {
        "id": "sec_006",
        "type": "projects",
        "order": 5,
        "data": {
          "items": [
            {
              "name": "OpenResume",
              "description": "Open-source resume builder",
              "url": "https://github.com/johndoe/openresume",
              "technologies": ["React", "Node.js"],
              "bullets": [
                "Built PDF generation engine serving 10k+ users"
              ]
            }
          ]
        }
      },
      {
        "id": "sec_007",
        "type": "certifications",
        "order": 6,
        "data": {
          "items": [
            {
              "name": "AWS Solutions Architect",
              "issuer": "Amazon Web Services",
              "date": "2023-06",
              "url": null
            }
          ]
        }
      }
    ]
  }
}
```

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 401 | `UNAUTHORIZED` | No valid session |
| 403 | `FORBIDDEN` | Resume belongs to another user |
| 404 | `NOT_FOUND` | Resume ID does not exist |

---

## 4. Delete Resume

**DELETE** `/resumes/:id`

| Field | Value |
| ----- | ----- |
| Auth | Required — `Cookie: better-auth.session_token` |

**Path Params:**

| Param | Type | Description |
| ----- | ---- | ----------- |
| id | string | Resume ID |

**Response — 200 OK:**

```json
{
  "data": { "deleted": true }
}
```

**Side effects:** Deletes R2 file, all resume_sections, and any related analyses/generations.

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 401 | `UNAUTHORIZED` | No valid session |
| 403 | `FORBIDDEN` | Resume belongs to another user |
| 404 | `NOT_FOUND` | Resume ID does not exist |

---

## 5. Download Original PDF

**GET** `/resumes/:id/download`

| Field | Value |
| ----- | ----- |
| Auth | Required — `Cookie: better-auth.session_token` |

**Response — 200 OK:**

| Header | Value |
| ------ | ----- |
| Content-Type | `application/pdf` |
| Content-Disposition | `attachment; filename="original_filename.pdf"` |

Body: raw PDF binary stream

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 401 | `UNAUTHORIZED` | No valid session |
| 403 | `FORBIDDEN` | Resume belongs to another user |
| 404 | `NOT_FOUND` | Resume or file not found |
