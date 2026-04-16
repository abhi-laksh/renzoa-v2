# API Contract: Key Concepts & Topics

All endpoints require auth: `Cookie: better-auth.session_token`

---

## 1. Trigger Concept Extraction

**POST** `/job-descriptions/:id/concepts`

**Request Body:** None (uses existing JD parsed data)

**Response — 201 Created:**

```json
{
  "data": {
    "jobDescriptionId": "jd_abc123",
    "status": "extracting",
    "message": "Key concepts extraction started."
  }
}
```

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 400 | `JD_NOT_PARSED` | JD has no `parsedData` yet |
| 403 | `FORBIDDEN` | JD belongs to another user |
| 404 | `NOT_FOUND` | JD not found |
| 429 | `RATE_LIMITED` | Too many extraction requests |

---

## 2. Get Key Concepts

**GET** `/job-descriptions/:id/concepts`

Returns the key concepts for a job description. This data is also included in the full JD detail response (`GET /job-descriptions/:id`).

**Response — 200 OK (concepts available):**

```json
{
  "data": {
    "jobDescriptionId": "jd_abc123",
    "keyConcepts": [
      {
        "id": "kc_001",
        "name": "Design Systems",
        "category": "methodology",
        "explanation": "A design system is a collection of reusable components, patterns, and guidelines that ensure visual and functional consistency across a product. In interviews, be prepared to discuss component APIs, theming strategies, accessibility standards, and how you handle versioning and adoption across teams.",
        "relevance": "Listed as a core requirement — they want someone who can build and maintain their design system."
      },
      {
        "id": "kc_002",
        "name": "Server Components",
        "category": "technology",
        "explanation": "React Server Components (RSC) render on the server and send HTML to the client, reducing JavaScript bundle size. They can access server-side resources directly. Key distinction: they cannot use hooks or browser APIs.",
        "relevance": "Next.js is in the tech stack — expect questions about when to use server vs client components."
      },
      {
        "id": "kc_003",
        "name": "Micro-Frontends",
        "category": "concept",
        "explanation": "An architectural pattern where a frontend is decomposed into smaller, independently deployable apps. Each team owns a slice of the UI. Key trade-offs: team autonomy vs consistency, shared dependencies vs bundle duplication.",
        "relevance": "Mentioned in responsibilities — they're likely splitting their monolithic frontend."
      }
    ]
  }
}
```

**Response — 200 OK (concepts not yet extracted):**

```json
{
  "data": {
    "jobDescriptionId": "jd_abc123",
    "keyConcepts": null
  }
}
```

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 403 | `FORBIDDEN` | JD belongs to another user |
| 404 | `NOT_FOUND` | JD not found |

---

## Notes

- Key concepts are stored as a JSON column on the `job_descriptions` table, not a separate table.
- Re-triggering extraction overwrites previous concepts.
- Concepts are also returned as part of the `GET /job-descriptions/:id` response (already defined in Feature 05's api-contract).
- Polling: client checks `GET /job-descriptions/:id/concepts` until `keyConcepts` is non-null.
