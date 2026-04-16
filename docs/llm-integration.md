# LLM Integration Strategy

**Date:** 2026-04-16
**Status:** Draft — Decisions to finalize before Phase 1

---

## 1. Usage Points

LLM calls power 6 features across the product:

| Feature | Operation | Input | Output |
| ------- | --------- | ----- | ------ |
| 01 — Upload & Parsing | Structure raw text into typed sections | Raw PDF text (~2-5K tokens) | JSON matching `resume_sections` schema |
| 03 — Analysis | Score resume, detect issues, suggest improvements | All sections serialized (~3K tokens) | Scores + issues + suggestions JSON |
| 05 — JD Tailoring | Compare resume to JD, generate tailored versions | Resume sections + parsed JD (~4K tokens) | Array of changes with original/tailored pairs |
| 06 — Cover Letter | Generate tailored cover letter | Resume sections + parsed JD + tone (~3K tokens) | Structured cover letter text |
| 07 — Interview Prep | Generate Q&A based on resume + JD | Resume sections + parsed JD (~3K tokens) | Array of questions with suggested answers |
| 08 — Key Concepts | Extract concepts from JD with explanations | JD parsed data (~2K tokens) | Array of concepts with brief explanations |

---

## 2. Provider Choice

**Decision needed:** OpenAI (GPT-4o) vs Anthropic (Claude) vs both with fallback.

### Evaluation Criteria

| Criteria | Weight | Notes |
| -------- | ------ | ----- |
| Structured output quality | High | Must reliably produce valid JSON matching Zod schemas |
| Cost per operation | High | Affects unit economics at scale |
| Speed (time to first token) | Medium | Queue-based, so latency is less critical than throughput |
| Context window | Medium | Most operations are <8K tokens total |
| Rate limits | Medium | Queue provides natural backpressure |
| Cloudflare Workers compatibility | High | SDK must work in Workers runtime (no Node.js-only deps) |

### Recommendation

Start with a single provider for MVP. Abstract the LLM call behind a `generateStructuredOutput(prompt, schema)` function so switching providers is a config change, not a code change.

---

## 3. Prompt Architecture

Every LLM call follows this pattern:

```
System prompt:  Role definition + output format constraints
User prompt:    Serialized data (resume sections, JD text, etc.)
Response:       JSON matching a Zod schema
```

### System Prompt Template

```
You are a professional resume expert. Your task is to [operation].

RULES:
- Only use information provided in the input. Do not fabricate experience, skills, or qualifications.
- [Operation-specific rules]

OUTPUT FORMAT:
Return a valid JSON object matching this exact schema:
[Zod schema described in plain text or JSON Schema]
```

### Input Serialization

Resume sections are serialized as a structured text block:

```
=== PERSONAL INFO ===
Name: John Doe
Email: john@example.com
...

=== EXPERIENCE ===
[1] Senior Engineer at Acme Corp (2022-01 — Present)
- Led migration of monolith to microservices, reducing deploy time by 60%
- Mentored team of 4 junior engineers

=== SKILLS ===
Languages: TypeScript, Python, Go
Frameworks: React, Next.js, Hono
```

This is more token-efficient than sending raw JSON and easier for the LLM to reason about.

---

## 4. Token Budgets

| Operation | Input (est.) | Output (est.) | Total | Model |
| --------- | ------------ | ------------- | ----- | ----- |
| Resume parsing | 2,000 | 2,000 | 4,000 | Standard |
| Resume analysis | 3,000 | 2,000 | 5,000 | Standard |
| JD parsing | 1,500 | 500 | 2,000 | Standard |
| Resume tailoring | 4,000 | 2,000 | 6,000 | Standard |
| Cover letter | 3,000 | 1,000 | 4,000 | Standard |
| Interview prep | 3,000 | 3,000 | 6,000 | Standard |
| Key concepts | 2,000 | 2,000 | 4,000 | Standard |

**Note:** "Standard" = the provider's mid-tier model (e.g., GPT-4o, Claude Sonnet). Use the cheapest model that produces reliable structured output.

---

## 5. Cost Estimation

Estimates at approximate API pricing (will vary by provider):

| Operations/month | Est. cost/month | Per-user (100 users) |
| ----------------- | --------------- | -------------------- |
| 100 users × 5 ops each = 500 | ~$2–5 | ~$0.02–0.05/user |
| 1,000 users × 5 ops each = 5,000 | ~$20–50 | ~$0.02–0.05/user |
| 10,000 users × 5 ops each = 50,000 | ~$200–500 | ~$0.02–0.05/user |

LLM cost per user is low. The real cost driver is frequency — power users who re-analyze and re-tailor multiple times.

**Cost controls:**
- Cache analysis results (don't re-analyze unchanged resumes)
- Rate limit LLM-powered endpoints (max 3 analyses per resume per hour)
- Use the cheapest adequate model per operation

---

## 6. Queue-Based Async Flow

All LLM calls go through Cloudflare Queues (`TASK_QUEUE`):

```
User action → API creates DB row (status: pending) → Enqueue message → Return ID to client
                                                          ↓
Queue consumer picks up message → Call LLM → Validate output → Persist result → Update status
                                                          ↓
Client polls GET endpoint until status is "completed" or "failed"
```

### Why async?

- LLM calls take 3-30s — too slow for synchronous HTTP responses
- Queue provides automatic retry on failure
- Prevents API timeouts on Cloudflare Workers (30s CPU limit)
- Enables backpressure when many users submit simultaneously

### Message types

| Queue message type | Feature | Handler |
| ------------------ | ------- | ------- |
| `parse-resume` | 01 | Extract text + LLM structuring |
| `analyze-resume` | 03 | Score + detect issues |
| `tailor-resume` | 05 | Compare resume vs JD |
| `generate-cover-letter` | 06 | Generate cover letter |
| `generate-interview-prep` | 07 | Generate Q&A |
| `extract-key-concepts` | 08 | Extract concepts from JD |

---

## 7. Output Validation

Every LLM response is validated with Zod before persisting:

```typescript
const result = llmResponseSchema.safeParse(JSON.parse(llmOutput));

if (!result.success) {
  // Retry with stricter prompt (1 retry)
  // If retry also fails, mark status as "failed"
}
```

**Common validation failures:**
- LLM returns prose instead of JSON → retry with "Return ONLY valid JSON" emphasis
- Missing required fields → retry with explicit field list
- Wrong types (string instead of number for scores) → Zod coercion handles this
- Extra fields → Zod `.strip()` removes them silently

---

## 8. Retry Strategy

```
Attempt 1: Normal call
Attempt 2: Retry with exponential backoff (2s delay)
Attempt 3: Retry with exponential backoff (4s delay)
After 3 failures: Mark status as "failed", log error
```

**Retry triggers:**
- LLM API returns 5xx or timeout
- LLM output fails Zod validation
- Network error

**Do NOT retry:**
- LLM API returns 4xx (bad request, auth failure) — these are config issues
- Rate limit (429) — respect `Retry-After` header, queue handles backpressure

---

## 9. Temperature & Model Selection

| Operation | Temperature | Reasoning |
| --------- | ----------- | --------- |
| Resume parsing | 0 | Deterministic extraction — same input should produce same structure |
| Resume analysis | 0 | Consistent scoring across runs |
| JD parsing | 0 | Deterministic extraction |
| Resume tailoring | 0.3 | Slight creativity for reframing bullets, but mostly factual |
| Cover letter | 0.5 | Needs natural writing style, but grounded in resume data |
| Interview prep | 0.3 | Questions should be realistic, answers grounded in data |
| Key concepts | 0 | Factual explanations |

---

## 10. Content Safety

- **Never fabricate experience.** Prompts explicitly state: "Only use information provided in the input."
- **Validate output references real data.** Suggestions that reference section IDs or fields are checked against actual resume data before displaying.
- **User reviews all LLM output.** Nothing is applied automatically — user always sees a diff or preview and explicitly accepts.
- **No PII in logs.** LLM prompts/responses are not logged. Only status, token counts, and error messages are logged.

---

## 11. Implementation Checklist

- [ ] Choose LLM provider and set up API key management (Cloudflare secrets)
- [ ] Create `apps/api/src/lib/llm/` module with `generateStructuredOutput()` abstraction
- [ ] Define Zod schemas for each operation's expected output
- [ ] Build and test prompts for each operation (start with resume parsing)
- [ ] Implement queue consumer dispatch by message type
- [ ] Add token usage tracking for cost monitoring
- [ ] Set up rate limiting on LLM-powered endpoints
