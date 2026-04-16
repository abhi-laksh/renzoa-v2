# API Contract: LinkedIn Profile Sync

All endpoints require auth: `Cookie: better-auth.session_token`

---

## 1. Import LinkedIn Data Export

**POST** `/resumes/import/linkedin`

| Field | Value |
| ----- | ----- |
| Auth | Required — `Cookie: better-auth.session_token` |
| Content-Type | `multipart/form-data` |

**Request Body (form-data):**

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| file | File (binary) | Yes | ZIP only, max 50MB |
| title | string | No | Max 100 chars. Defaults to "{Name}'s LinkedIn Resume" |

**Response — 201 Created:**

```json
{
  "data": {
    "id": "res_linkedin123",
    "title": "John Doe's LinkedIn Resume",
    "status": "parsed",
    "sourceType": "linkedin",
    "sectionsCreated": [
      "personal_info",
      "summary",
      "experience",
      "education",
      "skills",
      "certifications"
    ],
    "warnings": [
      "Languages.csv not found in export — languages section skipped.",
      "2 positions had no description — bullets will be empty."
    ],
    "createdAt": "2026-04-16T22:00:00.000Z"
  }
}
```

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 400 | `INVALID_FILE_TYPE` | Not a ZIP file |
| 400 | `FILE_TOO_LARGE` | Exceeds 50MB |
| 400 | `INVALID_LINKEDIN_EXPORT` | ZIP doesn't contain expected LinkedIn CSV files |
| 400 | `PARSE_FAILED` | CSV parsing error (corrupted or unexpected format) |
| 401 | `UNAUTHORIZED` | No valid session |
| 429 | `RATE_LIMITED` | Too many imports |

---

## Notes

- This is a **synchronous** endpoint — CSV parsing is fast, no queue needed
- The response includes `sectionsCreated` so the user knows what was imported
- `warnings` array lists non-fatal issues (missing files, empty fields)
- The uploaded ZIP is processed in memory and discarded — NOT stored in R2
- The created resume has `status: "parsed"` immediately (no async step)
- After import, the user is redirected to the resume editor (Feature 02) to review and enhance
- The resume uses `sourceType: "linkedin"` to distinguish from PDF uploads
- Re-importing creates a new resume — does not update an existing one (post-MVP: merge/diff)
