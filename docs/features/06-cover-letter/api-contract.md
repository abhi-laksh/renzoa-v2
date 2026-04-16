# API Contract: Cover Letter Generation

All endpoints require auth: `Cookie: better-auth.session_token`

---

## 1. Generate Cover Letter

**POST** `/cover-letters`

**Request Body:**

```json
{
  "resumeId": "res_abc123",
  "jobDescriptionId": "jd_abc123",
  "tone": "professional"
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| resumeId | string | Yes | Must exist and belong to user, status must be `parsed` |
| jobDescriptionId | string | Yes | Must exist and belong to user |
| tone | string | No | `professional` (default), `friendly`, or `formal` |

**Response — 201 Created:**

```json
{
  "data": {
    "id": "cvl_abc123",
    "resumeId": "res_abc123",
    "jobDescriptionId": "jd_abc123",
    "tone": "professional",
    "status": "pending",
    "createdAt": "2026-04-16T18:00:00.000Z"
  }
}
```

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 400 | `RESUME_NOT_PARSED` | Resume status is not `parsed` |
| 400 | `INVALID_TONE` | Unknown tone value |
| 404 | `NOT_FOUND` | Resume or JD not found |
| 429 | `RATE_LIMITED` | Too many generation requests |

---

## 2. Get Cover Letter

**GET** `/cover-letters/:id`

**Response — 200 OK:**

```json
{
  "data": {
    "id": "cvl_abc123",
    "resumeId": "res_abc123",
    "jobDescriptionId": "jd_abc123",
    "tone": "professional",
    "status": "completed",
    "content": {
      "greeting": "Dear Hiring Manager,",
      "opening": "I am writing to express my strong interest in the Senior Frontend Engineer position at Acme Corp. With over 8 years of experience building scalable web applications...",
      "body": [
        "In my current role at TechCo, I led the frontend migration from legacy jQuery to React and TypeScript, implementing a component library used across 12 product surfaces. This experience directly aligns with your need for someone who can lead frontend architecture decisions.",
        "I am particularly drawn to this role because of your focus on design systems. At my previous position, I built and maintained a design system serving 5 product teams, reducing UI inconsistencies by 70%."
      ],
      "closing": "I would welcome the opportunity to discuss how my experience in frontend architecture and design systems can contribute to Acme Corp's continued growth. Thank you for your consideration.",
      "signature": "Sincerely,\nJohn Doe"
    },
    "createdAt": "2026-04-16T18:00:00.000Z",
    "updatedAt": "2026-04-16T18:01:00.000Z"
  }
}
```

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 403 | `FORBIDDEN` | Cover letter belongs to another user |
| 404 | `NOT_FOUND` | Cover letter not found |

---

## 3. Update Cover Letter Content

**PATCH** `/cover-letters/:id`

**Request Body:**

```json
{
  "content": {
    "greeting": "Dear Ms. Johnson,",
    "opening": "I am excited to apply for...",
    "body": ["Updated paragraph 1...", "Updated paragraph 2..."],
    "closing": "I look forward to hearing from you.",
    "signature": "Best regards,\nJohn Doe"
  }
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| content | object | Yes | Must match cover letter content schema |

**Response — 200 OK:**

```json
{
  "data": {
    "id": "cvl_abc123",
    "content": { "...updated content..." },
    "updatedAt": "2026-04-16T19:00:00.000Z"
  }
}
```

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 400 | `VALIDATION_ERROR` | Content doesn't match schema |
| 400 | `NOT_COMPLETED` | Cannot edit a cover letter that hasn't finished generating |
| 403 | `FORBIDDEN` | Cover letter belongs to another user |

---

## 4. List Cover Letters

**GET** `/cover-letters`

**Query Params:**

| Param | Type | Default | Description |
| ----- | ---- | ------- | ----------- |
| page | number | 1 | Page number |
| limit | number | 20 | Items per page (max 50) |
| resumeId | string | — | Filter by source resume |

**Response — 200 OK:**

```json
{
  "data": [
    {
      "id": "cvl_abc123",
      "resumeId": "res_abc123",
      "jobDescriptionId": "jd_abc123",
      "tone": "professional",
      "status": "completed",
      "createdAt": "2026-04-16T18:00:00.000Z",
      "updatedAt": "2026-04-16T19:00:00.000Z"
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

## 5. Delete Cover Letter

**DELETE** `/cover-letters/:id`

**Response — 200 OK:**

```json
{
  "data": { "deleted": true }
}
```

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 403 | `FORBIDDEN` | Cover letter belongs to another user |
| 404 | `NOT_FOUND` | Cover letter not found |
