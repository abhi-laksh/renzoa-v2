---
id: "tool-cf-r2"
type: "tool"
name: "Cloudflare R2"
status: "adopted"
summary: "S3-compatible object storage. Holds raw uploaded PDFs and (future) generated PDF artifacts. Accessed via Cloudflare Workers binding through an adapter."
category: "service"
version: "n/a"
docs: "https://developers.cloudflare.com/r2/"
keywords: ["r2", "storage", "s3", "cloudflare", "pdf"]
updated: "2026-04-26"
tags: ["tool", "storage", "cloudflare"]
---

## Overview

Object storage for binary blobs. In [[api]] it's the destination for uploaded PDFs and the source [[pdf-parser-app]] reads from when consuming queue messages.

---

## Purpose

- Store user-uploaded resume PDFs.
- Future: store generated tailored-resume / cover-letter PDFs for download.
- Optional: store cached LinkedIn raw payloads if too large for KV.

---

## Where Used

- [[api]] — write path in [[apps/api/src/features/upload/router.ts]] via [[apps/api/src/adapters/r2.ts]].
- [[pdf-parser-app]] — read path via [[apps/pdf-parser/src/adapters/r2.ts]].

---

## Setup

- Create bucket: `wrangler r2 bucket create renzoa-uploads` (per env).
- Bind: `[[r2_buckets]] binding = "R2_BUCKET" bucket_name = "..."` in `wrangler.toml`.

---

## Common Usage

```ts
await env.R2_BUCKET.put(`uploads/${userId}/${uploadId}.pdf`, body, {
  httpMetadata: { contentType: 'application/pdf' },
});
const obj = await env.R2_BUCKET.get(key);
const buf = await obj?.arrayBuffer();
```

Key conventions:

- `uploads/{userId}/{uploadId}.pdf`
- `generated/{userId}/{artifactId}.pdf`
- `linkedin/{normalisedUrlHash}.json` (if KV is too small)

---

## Config

- Bucket name per env.
- No public access; use signed URLs only when [[web]] needs direct download.

---

## Limitations

- Multipart upload semantics differ from S3; large uploads need a different path (currently capped via `MAX_UPLOAD_BYTES`).
- List operations are paginated.
- Egress to outside Cloudflare is metered (free between R2 ↔ Workers).

---

## Alternatives

- **AWS S3** — works but breaks CF-only constraint, adds latency.
- **Stored in D1 as blobs** — terrible idea; D1 is not for blobs.

---

## Notes

- Always go through the R2 adapter — direct binding usage in feature code is a code-review block.
- Set Content-Type on put so signed-URL downloads behave.
