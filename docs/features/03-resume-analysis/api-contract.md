# API Contract: Resume Analysis & ATS Scoring

All endpoints require auth: `Cookie: better-auth.session_token`

---

## 1. Trigger Analysis

**POST** `/resumes/:resumeId/analyze`

**Request Body:** None (uses current resume sections)

**Response — 201 Created:**

```json
{
  "data": {
    "id": "anl_xyz789",
    "resumeId": "res_abc123",
    "status": "pending",
    "createdAt": "2026-04-16T14:00:00.000Z"
  }
}
```

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 400 | `RESUME_NOT_PARSED` | Resume status is not `parsed` |
| 401 | `UNAUTHORIZED` | No valid session |
| 403 | `FORBIDDEN` | Resume belongs to another user |
| 404 | `NOT_FOUND` | Resume not found |
| 429 | `RATE_LIMITED` | Too many analysis requests |

---

## 2. Get Analysis Result

**GET** `/resumes/:resumeId/analysis/:analysisId`

**Response — 200 OK:**

```json
{
  "data": {
    "id": "anl_xyz789",
    "resumeId": "res_abc123",
    "status": "completed",
    "scores": {
      "ats": 72,
      "completeness": 85,
      "impact": 58,
      "overall": 70
    },
    "issues": [
      {
        "id": "iss_001",
        "type": "weak_bullet",
        "severity": "high",
        "sectionId": "sec_003",
        "sectionType": "experience",
        "message": "Bullet 'Worked on backend systems' lacks specificity and measurable impact",
        "suggestion": "Redesigned backend API layer serving 50K daily requests, reducing p95 latency by 40%"
      },
      {
        "id": "iss_002",
        "type": "missing_section",
        "severity": "medium",
        "sectionId": null,
        "sectionType": "summary",
        "message": "No professional summary section found. ATS systems and recruiters expect a 2-3 sentence summary at the top.",
        "suggestion": null
      },
      {
        "id": "iss_003",
        "type": "ats_risk",
        "severity": "low",
        "sectionId": "sec_005",
        "sectionType": "skills",
        "message": "Skills listed without categorization. Grouping by type improves ATS keyword matching.",
        "suggestion": null
      }
    ],
    "suggestions": [
      {
        "id": "sug_001",
        "sectionId": "sec_003",
        "sectionType": "experience",
        "itemIndex": 0,
        "field": "bullets[1]",
        "original": "Worked on backend systems",
        "improved": "Redesigned backend API layer serving 50K daily requests, reducing p95 latency by 40%",
        "reason": "Added specificity, scale metrics, and measurable outcome"
      },
      {
        "id": "sug_002",
        "sectionId": "sec_003",
        "sectionType": "experience",
        "itemIndex": 0,
        "field": "bullets[2]",
        "original": "Helped with hiring",
        "improved": "Led technical interviews for 20+ engineering candidates, resulting in 6 hires across 2 quarters",
        "reason": "Quantified contribution and timeframe"
      }
    ],
    "createdAt": "2026-04-16T14:00:00.000Z"
  }
}
```

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 403 | `FORBIDDEN` | Resume belongs to another user |
| 404 | `NOT_FOUND` | Analysis or resume not found |

---

## 3. Get Latest Analysis

**GET** `/resumes/:resumeId/analysis/latest`

Returns the most recent completed analysis for a resume. Same response shape as endpoint 2.

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 404 | `NO_ANALYSIS` | No completed analysis exists for this resume |

---

## 4. Apply Suggestion

**POST** `/resumes/:resumeId/analysis/:analysisId/suggestions/:suggestionId/apply`

**Request Body:** None (applies the `improved` text from the suggestion)

**Response — 200 OK:**

```json
{
  "data": {
    "applied": true,
    "sectionId": "sec_003",
    "field": "bullets[1]",
    "newValue": "Redesigned backend API layer serving 50K daily requests, reducing p95 latency by 40%"
  }
}
```

This internally calls the section update logic (same as editor PATCH).

**Errors:**

| Status | Code | When |
| ------ | ---- | ---- |
| 400 | `ALREADY_APPLIED` | Suggestion was already applied |
| 404 | `NOT_FOUND` | Suggestion, analysis, or resume not found |

---

## 5. Dismiss Suggestion

**POST** `/resumes/:resumeId/analysis/:analysisId/suggestions/:suggestionId/dismiss`

**Response — 200 OK:**

```json
{
  "data": { "dismissed": true }
}
```

Marks the suggestion as dismissed (won't show again for this analysis).
