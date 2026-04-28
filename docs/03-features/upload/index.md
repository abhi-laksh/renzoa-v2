---
id: "upload-moc"
type: "index"
name: "Upload — MOC"
updated: "2026-04-26"
tags: ["moc", "upload"]
---

# Upload

- [[feature-upload-pdf]]
  - Tasks: [[task-validate-multipart-and-mime]], [[task-write-to-r2]], [[task-insert-upload-row]], [[task-enqueue-pdf-parse-job]]
  - Edge cases: [[ec-oversize-file]], [[ec-wrong-mime]], [[ec-r2-write-failure]], [[ec-queue-send-failure]], [[ec-duplicate-upload-idempotency]]
  - Tests: [[test-upload-pdf-happy-path]], [[test-upload-pdf-rejects-oversize]], [[test-upload-pdf-enqueues-job]]
