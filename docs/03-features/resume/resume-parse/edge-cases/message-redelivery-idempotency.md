---
id: "ec-message-redelivery-idempotency"
type: "edge-case"
name: "Message redelivery after partial success"
status: "open"
summary: "Pipeline finished work but failed to ack; queue redelivers."
keywords: ["queue", "idempotency"]
updated: "2026-04-26"
tags: ["edge-case", "resume-parse"]
---

## Overview

Cloudflare Queues at-least-once semantics mean any step after a successful side effect can be re-run.

## Scenario

`runPipeline` saved the Resume and updated status, then the [[pdf-parser-app]] (Cloudflare Worker) died before `msg.ack()`.

## Why It Happens

Cloudflare Workers timeout, runtime crash.

## Expected Behavior

Re-run is a no-op: pipeline reads `uploads.status`; if `parsed`, ack immediately. Resume upsert is safe regardless.

## Failure Behavior

Double-write resume rows; double-charge LLM tokens.

## Impacted Feature

[[feature-resume-parse]]

## Impacted Code / Files

- [[apps/pdf-parser/src/pipeline/run.ts]]
- [[apps/pdf-parser/src/db/repositories/upload.ts]]
- [[apps/pdf-parser/src/db/repositories/resume.ts]]

## Test Coverage

Future — pipeline-level test that runs the same job twice.

## Mitigation / Handling

Status check first, upsert keys, no I/O before status check.

## Notes

—
