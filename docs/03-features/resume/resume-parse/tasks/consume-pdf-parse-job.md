---
id: "task-consume-pdf-parse-job"
type: "task"
name: "Queue handler — consume PdfParseJob"
status: "planned"
priority: "p0"
summary: "Implement the PDF parser app `queue` handler that Zod-parses each message, calls `runPipeline`, and acks/retries per per-message error class."
assigned_to: ""
est: "0.5d"
breaking_change: false
decision: "Per-message try/catch — never throw out of the batch loop."
keywords: ["pdf-parser-app", "queue", "handler"]
updated: "2026-04-26"
tags: ["task", "resume-parse"]
---

## Overview

[[pdf-parser-app]] entrypoint loop.

## Why

Single point of message lifecycle (ack/retry/DLQ). See [[pdf-parser-arch]].

## Parent Feature

[[feature-resume-parse]]

## Implementation Plan

1. Export `default { queue }` in [[apps/pdf-parser/src/index.ts]].
2. For each `msg`: `try { const job = PdfParseJob.parse(msg.body); await runPipeline(job, env, ctx); msg.ack(); } catch (e) { isPermanent(e) ? msg.ack() : msg.retry(); }` — see [[pdf-parser-arch]] sample.
3. `isPermanent`: Zod parse error on input or output, R2 404, oversize.

## Subtasks

None.

## Files to Change

- [[apps/pdf-parser/src/index.ts]]
- [[apps/pdf-parser/src/pipeline/run.ts]]
- [[apps/pdf-parser/src/schema/queue-message.ts]]

## Code References

- [[apps/pdf-parser/src/index.ts]]

## Related Tests

- [[test-resume-parse-happy-path]]

## Blockers

None.

## Done Criteria

- Handler compiles and is wired in `wrangler.toml` queue consumer config (see [[pdf-parser-infra]]).
- Per-message error isolation verified.

## Notes

—
