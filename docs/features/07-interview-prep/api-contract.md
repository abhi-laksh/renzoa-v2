# API Contract: Interview Preparation

All endpoints require auth: `Cookie: better-auth.session_token`

---

## 1. Generate Interview Prep

**POST** `/interview-preps`

**Request Body:**

```json
{
  "resumeId": "res_abc123",
  "jobDescriptionId": "jd_abc123"
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| resumeId | string | Yes | Must exist and belong to user, status must be `parsed` |
| jobDescriptionId | string | Yes | Must exist and belong to user |

**Response — 201 Created:**

```json
{
  "data": {
    "id": "itp_abc123",
    "resumeId": "res_abc123",
    "jobDescriptionId": "jd_abc123",
    "status": "pending",
    "createdAt": "2026-04-16T20:00:00.000Z"
  }
}
```

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 400 | `RESUME_NOT_PARSED` | Resume status is not `parsed` |
| 404 | `NOT_FOUND` | Resume or JD not found |
| 429 | `RATE_LIMITED` | Too many generation requests |

---

## 2. Get Interview Prep

**GET** `/interview-preps/:id`

**Response — 200 OK:**

```json
{
  "data": {
    "id": "itp_abc123",
    "resumeId": "res_abc123",
    "jobDescriptionId": "jd_abc123",
    "status": "completed",
    "questions": [
      {
        "id": "q_001",
        "category": "behavioral",
        "question": "Tell me about a time you led a team through a challenging technical migration.",
        "suggestedAnswer": "At Acme Corp, I led the migration of our monolith to microservices. The challenge was coordinating across 4 teams while maintaining 99.9% uptime...",
        "tips": "Use STAR format. Emphasize the scale and measurable outcome."
      },
      {
        "id": "q_002",
        "category": "technical",
        "question": "How would you approach building a component library with React and TypeScript?",
        "suggestedAnswer": "In my experience building OpenResume's component library, I started by auditing existing components for patterns...",
        "tips": "Reference your actual project experience. Discuss trade-offs you encountered."
      },
      {
        "id": "q_003",
        "category": "situational",
        "question": "If you disagreed with a design decision made by a senior engineer, how would you handle it?",
        "suggestedAnswer": "I would first seek to understand their reasoning fully...",
        "tips": "Show both confidence and diplomacy. Reference a real situation if possible."
      },
      {
        "id": "q_004",
        "category": "general",
        "question": "Why are you interested in this role at Acme Corp?",
        "suggestedAnswer": "My experience with React and design systems aligns directly with what Acme Corp is building...",
        "tips": "Connect your experience to their specific needs. Show you've researched the company."
      }
    ],
    "createdAt": "2026-04-16T20:00:00.000Z"
  }
}
```

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 403 | `FORBIDDEN` | Interview prep belongs to another user |
| 404 | `NOT_FOUND` | Interview prep not found |

---

## 3. List Interview Preps

**GET** `/interview-preps`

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
      "id": "itp_abc123",
      "resumeId": "res_abc123",
      "jobDescriptionId": "jd_abc123",
      "status": "completed",
      "questionCount": 12,
      "createdAt": "2026-04-16T20:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 2,
    "totalPages": 1
  }
}
```

---

## 4. Delete Interview Prep

**DELETE** `/interview-preps/:id`

**Response — 200 OK:**

```json
{
  "data": { "deleted": true }
}
```

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 403 | `FORBIDDEN` | Interview prep belongs to another user |
| 404 | `NOT_FOUND` | Interview prep not found |
