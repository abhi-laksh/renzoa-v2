import type { Env } from "../trpc/context";
import { handlePdfParse } from "./handlers/pdf-parse";

export type QueueJob = {
  type: "pdf-parse";
  uploadId: string;
  userId: string;
  r2Key: string;
};

function isPdfParseJob(value: unknown): value is QueueJob {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    v.type === "pdf-parse" &&
    typeof v.uploadId === "string" &&
    typeof v.userId === "string" &&
    typeof v.r2Key === "string"
  );
}

export async function queueConsumer(
  batch: MessageBatch<unknown>,
  env: Env,
): Promise<void> {
  for (const message of batch.messages) {
    try {
      const body = message.body;
      if (isPdfParseJob(body)) {
        await handlePdfParse(
          { uploadId: body.uploadId, userId: body.userId, r2Key: body.r2Key },
          env,
        );
        message.ack();
      } else {
        console.warn(JSON.stringify({ event: "queue_unknown_message", body }));
        message.ack();
      }
    } catch (err) {
      console.error(
        JSON.stringify({
          event: "queue_message_failed",
          messageId: message.id,
          error: err instanceof Error ? err.message : String(err),
        }),
      );
      message.retry();
    }
  }
}
