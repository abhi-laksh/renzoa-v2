import { describe, expect, it, vi } from "vitest";
import { TRPCError } from "@trpc/server";
import { pdfParseJobSchema } from "../../../queue/schema";
import { uploadResumePdf } from "../service";

function pdfBuffer(): ArrayBuffer {
  const buf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x0a]); // %PDF\n
  return buf.buffer as ArrayBuffer;
}

function nonPdfBuffer(): ArrayBuffer {
  return new TextEncoder().encode("PK not a pdf").buffer as ArrayBuffer;
}

function oversizeBuffer(): ArrayBuffer {
  const buf = new Uint8Array(5 * 1024 * 1024 + 1);
  buf.set([0x25, 0x50, 0x44, 0x46]);
  return buf.buffer as ArrayBuffer;
}

function makeRepository() {
  return {
    insertUpload: vi.fn(async () => undefined),
    updateUploadStatus: vi.fn(async () => undefined),
    findById: vi.fn(async () => null),
  };
}

function makeBucket() {
  const store = new Map<string, ArrayBuffer>();
  return {
    put: vi.fn(async (key: string, body: ArrayBuffer) => {
      store.set(key, body);
    }),
    delete: vi.fn(async (key: string) => {
      store.delete(key);
    }),
    get: vi.fn(),
    _store: store,
  } as unknown as ReturnType<typeof makeBucket>;
}

function makeQueue() {
  const sent: unknown[] = [];
  return {
    send: vi.fn(async (msg: unknown) => {
      sent.push(msg);
    }),
    _sent: sent,
  };
}

function makeDeps() {
  return {
    repository: makeRepository(),
    bucket: makeBucket() as unknown as R2Bucket,
    queue: makeQueue(),
  };
}

describe("uploadResumePdf — happy path", () => {
  it("returns uploadId", async () => {
    const deps = makeDeps();
    const result = await uploadResumePdf(
      {
        userId: "u1",
        fileBuffer: pdfBuffer(),
        fileName: "cv.pdf",
        contentType: "application/pdf",
      },
      deps as never,
    );
    expect(result.uploadId).toMatch(/^upl_/);
  });

  it("writes to R2 before inserting DB row", async () => {
    const callOrder: string[] = [];
    const deps = makeDeps();
    (deps.bucket as ReturnType<typeof makeBucket>).put = vi.fn(async () => {
      callOrder.push("r2");
    });
    deps.repository.insertUpload = vi.fn(async () => {
      callOrder.push("db");
    });

    await uploadResumePdf(
      {
        userId: "u1",
        fileBuffer: pdfBuffer(),
        fileName: "cv.pdf",
        contentType: "application/pdf",
      },
      deps as never,
    );

    expect(callOrder).toEqual(["r2", "db"]);
  });

  it("enqueues exactly one PdfParseJob matching schema", async () => {
    const deps = makeDeps();
    const result = await uploadResumePdf(
      {
        userId: "u1",
        fileBuffer: pdfBuffer(),
        fileName: "cv.pdf",
        contentType: "application/pdf",
      },
      deps as never,
    );

    expect(deps.queue.send).toHaveBeenCalledOnce();
    const msg = (deps.queue as ReturnType<typeof makeQueue>)._sent[0];
    const parsed = pdfParseJobSchema.safeParse(msg);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.uploadId).toBe(result.uploadId);
      expect(parsed.data.userId).toBe("u1");
      expect(parsed.data.r2Key).toMatch(/^uploads\/u1\//);
    }
  });

  it("inserts row with status queued", async () => {
    const deps = makeDeps();
    await uploadResumePdf(
      {
        userId: "u1",
        fileBuffer: pdfBuffer(),
        fileName: "cv.pdf",
        contentType: "application/pdf",
      },
      deps as never,
    );
    expect(deps.repository.insertUpload).toHaveBeenCalledWith(
      expect.objectContaining({ status: "queued", userId: "u1" }),
    );
  });

  it("accepts empty contentType (sniff-only path)", async () => {
    const deps = makeDeps();
    const result = await uploadResumePdf(
      {
        userId: "u1",
        fileBuffer: pdfBuffer(),
        fileName: "cv.pdf",
        contentType: "",
      },
      deps as never,
    );
    expect(result.uploadId).toMatch(/^upl_/);
  });
});

describe("uploadResumePdf — validation", () => {
  it("rejects when magic bytes are not %PDF", async () => {
    const deps = makeDeps();
    await expect(
      uploadResumePdf(
        {
          userId: "u1",
          fileBuffer: nonPdfBuffer(),
          fileName: "evil.pdf",
          contentType: "application/pdf",
        },
        deps as never,
      ),
    ).rejects.toBeInstanceOf(TRPCError);
    expect(deps.bucket.put).not.toHaveBeenCalled();
    expect(deps.repository.insertUpload).not.toHaveBeenCalled();
  });

  it("rejects INVALID_FILE_TYPE when magic bytes fail", async () => {
    const deps = makeDeps();
    await expect(
      uploadResumePdf(
        {
          userId: "u1",
          fileBuffer: nonPdfBuffer(),
          fileName: "fake.pdf",
          contentType: "application/pdf",
        },
        deps as never,
      ),
    ).rejects.toMatchObject({ message: "INVALID_FILE_TYPE" });
  });

  it("rejects when contentType is non-PDF (after sniff)", async () => {
    const deps = makeDeps();
    await expect(
      uploadResumePdf(
        {
          userId: "u1",
          fileBuffer: pdfBuffer(),
          fileName: "image.png",
          contentType: "image/png",
        },
        deps as never,
      ),
    ).rejects.toMatchObject({ message: "INVALID_FILE_TYPE" });
    expect(deps.bucket.put).not.toHaveBeenCalled();
  });

  it("rejects FILE_TOO_LARGE when buffer exceeds 5MB", async () => {
    const deps = makeDeps();
    await expect(
      uploadResumePdf(
        {
          userId: "u1",
          fileBuffer: oversizeBuffer(),
          fileName: "big.pdf",
          contentType: "application/pdf",
        },
        deps as never,
      ),
    ).rejects.toMatchObject({ message: "FILE_TOO_LARGE" });
    expect(deps.bucket.put).not.toHaveBeenCalled();
    expect(deps.repository.insertUpload).not.toHaveBeenCalled();
  });

  it("rejects buffer with only 3 bytes (too short to sniff)", async () => {
    const deps = makeDeps();
    const tiny = new ArrayBuffer(3);
    await expect(
      uploadResumePdf(
        {
          userId: "u1",
          fileBuffer: tiny,
          fileName: "tiny.pdf",
          contentType: "application/pdf",
        },
        deps as never,
      ),
    ).rejects.toBeInstanceOf(TRPCError);
  });
});

describe("uploadResumePdf — R2 write failure", () => {
  it("propagates R2 error without inserting DB row", async () => {
    const deps = makeDeps();
    (deps.bucket as ReturnType<typeof makeBucket>).put = vi
      .fn()
      .mockRejectedValue(new Error("R2 network timeout"));

    await expect(
      uploadResumePdf(
        {
          userId: "u1",
          fileBuffer: pdfBuffer(),
          fileName: "cv.pdf",
          contentType: "application/pdf",
        },
        deps as never,
      ),
    ).rejects.toThrow("R2 network timeout");
    expect(deps.repository.insertUpload).not.toHaveBeenCalled();
    expect(deps.queue.send).not.toHaveBeenCalled();
  });
});

describe("uploadResumePdf — queue send failure (C1+C2)", () => {
  it("marks row failed_to_enqueue on queue error", async () => {
    const deps = makeDeps();
    deps.queue.send = vi.fn().mockRejectedValue(new Error("queue unavailable"));

    await expect(
      uploadResumePdf(
        {
          userId: "u1",
          fileBuffer: pdfBuffer(),
          fileName: "cv.pdf",
          contentType: "application/pdf",
        },
        deps as never,
      ),
    ).rejects.toBeInstanceOf(TRPCError);
    expect(deps.repository.updateUploadStatus).toHaveBeenCalledWith(
      expect.any(String),
      "failed_to_enqueue",
    );
  });

  it("deletes R2 object on queue failure (C2 — no orphan)", async () => {
    const deps = makeDeps();
    let writtenKey: string | undefined;
    (deps.bucket as ReturnType<typeof makeBucket>).put = vi.fn(
      async (key: string) => {
        writtenKey = key;
      },
    );
    deps.queue.send = vi.fn().mockRejectedValue(new Error("queue unavailable"));

    await expect(
      uploadResumePdf(
        {
          userId: "u1",
          fileBuffer: pdfBuffer(),
          fileName: "cv.pdf",
          contentType: "application/pdf",
        },
        deps as never,
      ),
    ).rejects.toBeInstanceOf(TRPCError);
    expect(deps.bucket.delete).toHaveBeenCalledWith(writtenKey);
  });

  it("still returns INTERNAL_SERVER_ERROR even if R2 cleanup also fails", async () => {
    const deps = makeDeps();
    deps.queue.send = vi.fn().mockRejectedValue(new Error("queue unavailable"));
    (deps.bucket as ReturnType<typeof makeBucket>).delete = vi
      .fn()
      .mockRejectedValue(new Error("r2 delete failed too"));

    const err = await uploadResumePdf(
      {
        userId: "u1",
        fileBuffer: pdfBuffer(),
        fileName: "cv.pdf",
        contentType: "application/pdf",
      },
      deps as never,
    ).catch((e) => e);

    expect(err).toBeInstanceOf(TRPCError);
    expect((err as TRPCError).code).toBe("INTERNAL_SERVER_ERROR");
  });
});

describe("uploadResumePdf — duplicate upload", () => {
  it("accepts same file twice (idempotency not enforced)", async () => {
    const deps = makeDeps();
    const args = {
      userId: "u1",
      fileBuffer: pdfBuffer(),
      fileName: "cv.pdf",
      contentType: "application/pdf",
    };
    const first = await uploadResumePdf(args, deps as never);
    const second = await uploadResumePdf(args, deps as never);

    expect(first.uploadId).toMatch(/^upl_/);
    expect(second.uploadId).toMatch(/^upl_/);
    expect(first.uploadId).not.toBe(second.uploadId);
    expect(deps.repository.insertUpload).toHaveBeenCalledTimes(2);
  });
});
