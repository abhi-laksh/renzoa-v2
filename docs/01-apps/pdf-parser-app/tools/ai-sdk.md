---
id: "tool-ai-sdk-pdf-parser"
type: "tool"
name: "Vercel AI SDK (PDF parser app)"
status: "adopted"
summary: "Provider-agnostic LLM adapter used by pdf-parser-app to structure resume text into Zod-validated JSON via generateObject."
category: "library"
version: "latest"
docs: "https://sdk.vercel.ai/docs"
keywords: ["ai-sdk", "llm", "generate-object", "vercel", "pdf-parser-app"]
updated: "2026-04-26"
tags: ["tool", "ai", "pdf-parser"]
---

## Overview

Vercel AI SDK exposes a uniform interface over multiple LLM providers (OpenAI, Anthropic, Google). [[pdf-parser-app]] uses `generateObject` to coerce raw extracted text into the canonical resume Zod schema. For api-side AI usage (tailoring, cover letter, interview Q&A) see [[tool-ai-sdk]].

---

## Purpose

- Provider-agnostic LLM access — swap models without changing pipeline code.
- Structured output via Zod schema — `generateObject` returns a validated object.
- Single call site for retries / model selection / temperature in the PDF parser app.

---

## Where Used

- [[pdf-parser-app]] — [[apps/pdf-parser/src/adapters/ai.ts]]; called from the pipeline once per message.

---

## Setup

- Install: `pnpm --filter pdf-parser add ai @ai-sdk/openai` (or other provider package).
- Provider key as Wrangler secret (`OPENAI_API_KEY` etc.).
- Pin model id via `LLM_MODEL` env var.

---

## Common Usage

```ts
// adapters/ai.ts
import { generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';
import { ResumeJson } from '../schema/resume';

export async function structureResume(text: string, env: Env) {
  const { object } = await generateObject({
    model: openai(env.LLM_MODEL),
    schema: ResumeJson,
    system: RESUME_STRUCTURING_PROMPT,
    prompt: text,
  });
  return object; // already Zod-validated
}
```

Patterns:

- Always pass a Zod schema to `generateObject`.
- One adapter call per message; no fanning-out.
- On schema validation failure (rare with `generateObject` but possible), retry once with a stricter system prompt; if still failing, mark permanent.

---

## Config

- `LLM_MODEL` env var — pinned model id.
- Provider key secret (per env).
- Temperature kept low (0–0.3) for structuring; higher for tailoring (in [[api]]).

---

## Limitations

- Provider drift — even pinned models can change behaviour. Snapshot prompts and outputs in tests.
- Latency: structuring a long resume can take several seconds; queue absorbs it.
- Cost: per-token billing; cap input length defensively.

---

## Alternatives

- **Direct provider SDKs** (`openai` etc.) — more control, but locks the PDF parser app to a vendor.
- **LangChain** — heavier, less Cloudflare-Workers-friendly historically.

---

## Notes

- Keep prompt strings versioned (in code, with a comment header). Treat them as production code.
- The `ResumeJson` schema is the canonical contract — see [[apps/pdf-parser/src/schema/resume.ts]] (shared with [[api]]).
