import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { startHarness, type Harness } from "../../../test/harness";
import { trpcMutation } from "../../../test/trpc-client";
import { uploads } from "../../../db/schema";
import { UPLOAD_MAX_FILE_SIZE_BYTES } from "../schema";
import type { PdfParseJob } from "../../../queue/schema";

function pdfBytes(sizeBytes?: number): Uint8Array {
  if (sizeBytes !== undefined) {
    const buf = new Uint8Array(sizeBytes);
    // %PDF magic header at the start
    buf.set([0x25, 0x50, 0x44, 0x46]);
    return buf;
  }
  return new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x0a]);
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  // btoa is available in Node 18+; vitest tests run on Node.
  return Buffer.from(binary, "binary").toString("base64");
}

interface UploadResult {
  uploadId: string;
}

describe("upload.resume — e2e (real DB, real HTTP)", () => {
  let h: Harness;

  beforeEach(async () => {
    h = await startHarness();
  });
  afterEach(async () => {
    await h.close();
  });

  it("happy path: persists row, writes to R2, enqueues parse job", async () => {
    const bytes = pdfBytes();
    const res = await trpcMutation<UploadResult>(
      h.baseUrl,
      "upload.resume",
      {
        fileName: "cv.pdf",
        contentType: "application/pdf",
        fileBase64: toBase64(bytes),
      },
      { token: "test-session" },
    );

    expect(res.status).toBe(200);
    expect(res.error).toBeNull();
    expect(res.data?.uploadId).toMatch(/^upl_/);
    const uploadId = res.data!.uploadId;

    // DB row exists, scoped to user, status queued
    const rows = await h.db
      .select()
      .from(uploads)
      .where(eq(uploads.id, uploadId));
    expect(rows).toHaveLength(1);
    expect(rows[0].userId).toBe(h.ids.userId);
    expect(rows[0].status).toBe("queued");
    expect(rows[0].fileName).toBe("cv.pdf");
    expect(rows[0].fileSizeBytes).toBe(bytes.byteLength);
    expect(rows[0].fileKey).toBe(`uploads/${h.ids.userId}/${uploadId}.pdf`);

    // R2 put captured
    expect(h.files.puts).toHaveLength(1);
    expect(h.files.puts[0].key).toBe(rows[0].fileKey);
    expect(h.files.puts[0].contentType).toBe("application/pdf");

    // Queue message captured with pdf parse job shape (consumed by pdf-parser worker)
    expect(h.queue.messages).toHaveLength(1);
    const job = h.queue.messages[0] as PdfParseJob;
    expect(job.type).toBe("pdf");
    expect(job.uploadId).toBe(uploadId);
    expect(job.userId).toBe(h.ids.userId);
    expect(job.r2Key).toBe(rows[0].fileKey);
  });

  it("unauthenticated request → UNAUTHORIZED, no side effects", async () => {
    const unauth = await startHarness({ user: null });
    try {
      const res = await trpcMutation(
        unauth.baseUrl,
        "upload.resume",
        {
          fileName: "cv.pdf",
          contentType: "application/pdf",
          fileBase64: toBase64(pdfBytes()),
        },
      );
      expect(res.error?.code).toBe("UNAUTHORIZED");
      expect(unauth.files.puts).toHaveLength(0);
      expect(unauth.queue.messages).toHaveLength(0);
    } finally {
      await unauth.close();
    }
  });

  it("payload exceeding 5MB cap → BAD_REQUEST (FILE_TOO_LARGE)", async () => {
    const huge = pdfBytes(UPLOAD_MAX_FILE_SIZE_BYTES + 1);
    const res = await trpcMutation(
      h.baseUrl,
      "upload.resume",
      {
        fileName: "huge.pdf",
        contentType: "application/pdf",
        fileBase64: toBase64(huge),
      },
      { token: "test-session" },
    );
    expect(res.error?.code).toBe("BAD_REQUEST");
    expect(res.error?.message).toBe("FILE_TOO_LARGE");

    // No R2 write, no queue send
    expect(h.files.puts).toHaveLength(0);
    expect(h.queue.messages).toHaveLength(0);
    // No DB row created for this attempt
    const rows = await h.db.select().from(uploads);
    // Only the two rows seeded by harness exist
    expect(rows).toHaveLength(2);
  });

  it("non-PDF bytes → BAD_REQUEST (INVALID_FILE_TYPE)", async () => {
    const notPdf = new TextEncoder().encode("hello world, not a pdf at all");
    const res = await trpcMutation(
      h.baseUrl,
      "upload.resume",
      {
        fileName: "fake.pdf",
        contentType: "application/pdf",
        fileBase64: toBase64(notPdf),
      },
      { token: "test-session" },
    );
    expect(res.error?.code).toBe("BAD_REQUEST");
    expect(res.error?.message).toBe("INVALID_FILE_TYPE");
    expect(h.files.puts).toHaveLength(0);
    expect(h.queue.messages).toHaveLength(0);
  });

  it("non-pdf contentType (valid magic bytes) → BAD_REQUEST (INVALID_FILE_TYPE)", async () => {
    const res = await trpcMutation(
      h.baseUrl,
      "upload.resume",
      {
        fileName: "cv.pdf",
        contentType: "image/png",
        fileBase64: toBase64(pdfBytes()),
      },
      { token: "test-session" },
    );
    expect(res.error?.code).toBe("BAD_REQUEST");
    expect(res.error?.message).toBe("INVALID_FILE_TYPE");
    expect(h.files.puts).toHaveLength(0);
    expect(h.queue.messages).toHaveLength(0);
  });

  it("uploads are scoped per user: row owned by uploader, not seen by other user's seed rows", async () => {
    const before = await h.db.select().from(uploads);
    // 2 seed rows: one for current user, one for other user
    expect(before).toHaveLength(2);

    const res = await trpcMutation<UploadResult>(
      h.baseUrl,
      "upload.resume",
      {
        fileName: "cv.pdf",
        contentType: "application/pdf",
        fileBase64: toBase64(pdfBytes()),
      },
      { token: "test-session" },
    );
    expect(res.status).toBe(200);
    const uploadId = res.data!.uploadId;

    // Current user now has 2 uploads (seed + new), other user still has 1
    const currentUserRows = await h.db
      .select()
      .from(uploads)
      .where(eq(uploads.userId, h.ids.userId));
    const otherUserRows = await h.db
      .select()
      .from(uploads)
      .where(eq(uploads.userId, h.ids.otherUserId));
    expect(currentUserRows).toHaveLength(2);
    expect(otherUserRows).toHaveLength(1);
    expect(currentUserRows.some((r) => r.id === uploadId)).toBe(true);
    expect(otherUserRows.some((r) => r.id === uploadId)).toBe(false);
  });

  it("queue send failure → INTERNAL_ERROR, row marked failed_to_enqueue, R2 object cleaned up", async () => {
    const failingQueue = {
      messages: [] as unknown[],
      async send() {
        throw new Error("queue down");
      },
    };
    const sandbox = await startHarness({ queue: failingQueue });
    try {
      const res = await trpcMutation<UploadResult>(
        sandbox.baseUrl,
        "upload.resume",
        {
          fileName: "cv.pdf",
          contentType: "application/pdf",
          fileBase64: toBase64(pdfBytes()),
        },
        { token: "test-session" },
      );
      expect(res.error?.code).toBe("INTERNAL_SERVER_ERROR");

      // Row should have been inserted then marked failed_to_enqueue
      const rows = await sandbox.db
        .select()
        .from(uploads)
        .where(eq(uploads.userId, sandbox.ids.userId));
      // 1 seed + 1 failed_to_enqueue
      const failed = rows.find((r) => r.status === "failed_to_enqueue");
      expect(failed).toBeTruthy();

      // R2 cleanup happened: put then delete for the same key
      expect(sandbox.files.puts).toHaveLength(1);
      expect(sandbox.files.deletes).toContain(sandbox.files.puts[0].key);
    } finally {
      await sandbox.close();
    }
  });
});
