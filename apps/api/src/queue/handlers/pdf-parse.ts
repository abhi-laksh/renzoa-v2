import { createDb } from "../../db/client";
import { UploadRepository } from "../../features/upload/repository";
import type { Env } from "../../trpc/context";

export interface PdfParseMessage {
  uploadId: string;
  userId: string;
  r2Key: string;
}

export async function handlePdfParse(
  message: PdfParseMessage,
  env: Env,
): Promise<void> {
  const db = createDb(env.DB);
  const repo = new UploadRepository(db);

  console.info(
    JSON.stringify({
      event: "pdf_parse_received",
      uploadId: message.uploadId,
      userId: message.userId,
    }),
  );

  await repo.updateUploadStatus(message.uploadId, "processing");
}
