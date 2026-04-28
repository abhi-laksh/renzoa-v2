---
id: "resume-moc"
type: "index"
name: "Resume — MOC"
updated: "2026-04-26"
tags: ["moc", "resume"]
---

# Resume

> The shared `ResumeBuilder` ([[apps/api/src/features/resume/builder.ts]] / [[apps/pdf-parser/src/features/resume/builder.ts]] — same module re-exported via the shared resume package) is the **canonical assembly point** for all Resume JSON in the system. PDF parse, LinkedIn sync, and tailor all funnel through it so canonical-schema output cannot drift between sources.

- [[feature-resume-parse]]
  - Tasks: [[task-consume-pdf-parse-job]], [[task-fetch-pdf-from-r2]], [[task-extract-text-pdf-parse]], [[task-structure-with-ai-sdk]], [[task-assemble-with-resume-builder]], [[task-validate-resume-zod]], [[task-persist-resume-json]], [[task-emit-status-update]]
  - Edge cases: [[ec-empty-pdf]], [[ec-scanned-image-pdf]], [[ec-ai-returns-invalid-json]], [[ec-ai-rate-limited]], [[ec-d1-write-conflict]], [[ec-message-redelivery-idempotency]], [[ec-builder-partial-build]]
  - Tests: [[test-resume-parse-happy-path]], [[test-resume-parse-handles-empty-pdf]], [[test-resume-parse-zod-rejects-invalid-ai-output]], [[test-resume-builder-assembles-from-ai-chunks]]
- [[feature-tailor-resume]]
  - Tasks: [[task-accept-jd-input]], [[task-select-prompt-strategy]], [[task-call-ai-sdk]], [[task-apply-tailor-edits-with-builder]], [[task-validate-and-persist-tailored]]
  - Edge cases: [[ec-very-long-jd]], [[ec-prompt-injection-in-jd]], [[ec-ai-truncation]], [[ec-tailor-edit-violates-schema]]
  - Tests: [[test-tailor-resume-happy-path]], [[test-tailor-resume-strategy-switch]], [[test-tailor-builder-rejects-invalid-edit]]
