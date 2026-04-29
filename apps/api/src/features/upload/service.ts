import { TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";
import { sniffPdf } from "../../lib/pdf";
import { deleteFile, uploadFile, uploadFileKey } from "../../adapters/r2";
import { pdfParseJobSchema } from "../../queue/schema";
import type { UploadRepository } from "./repository";
import { UPLOAD_MAX_FILE_SIZE_BYTES, type UploadSummary } from "./schema";

export interface UploadServiceDeps {
  repository: UploadRepository;
  bucket: R2Bucket;
  queue: { send(message: unknown): Promise<void> };
}

export interface UploadResumePdfArgs {
  userId: string;
  fileBuffer: ArrayBuffer;
  fileName: string;
  contentType: string;
}

export async function uploadResumePdf(
  args: UploadResumePdfArgs,
  deps: UploadServiceDeps,
): Promise<UploadSummary> {
  const { repository, bucket, queue } = deps;

  if (args.fileBuffer.byteLength > UPLOAD_MAX_FILE_SIZE_BYTES) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "FILE_TOO_LARGE",
    });
  }

  // H3: magic-byte sniff first; mime header is untrustworthy client input
  if (!sniffPdf(args.fileBuffer)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "INVALID_FILE_TYPE",
    });
  }

  if (args.contentType && args.contentType !== "application/pdf") {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "INVALID_FILE_TYPE",
    });
  }

  const uploadId = `upl_${nanoid(12)}`;
  const r2Key = uploadFileKey(args.userId, uploadId);

  await uploadFile(bucket, r2Key, args.fileBuffer, {
    contentType: "application/pdf",
  });

  await repository.insertUpload({
    id: uploadId,
    userId: args.userId,
    fileKey: r2Key,
    fileName: args.fileName,
    fileSizeBytes: args.fileBuffer.byteLength,
    status: "queued",
  });

  const job = pdfParseJobSchema.parse({
    type: "pdf-parse",
    uploadId,
    userId: args.userId,
    r2Key,
  });

  try {
    await queue.send(job);
  } catch (err) {
    console.error(
      JSON.stringify({
        event: "queue_send_failed",
        uploadId,
        error: String(err),
      }),
    );
    await repository.updateUploadStatus(uploadId, "failed_to_enqueue");
    // C2: clean up the orphaned R2 object so storage is not leaked
    try {
      await deleteFile(bucket, r2Key);
    } catch (r2Err) {
      console.warn(
        JSON.stringify({
          event: "r2_cleanup_failed_after_queue_error",
          uploadId,
          error: String(r2Err),
        }),
      );
    }
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "INTERNAL_ERROR",
    });
  }

  return { uploadId };
}
