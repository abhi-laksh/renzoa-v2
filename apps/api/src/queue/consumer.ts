import type { AppEnv } from "../common/types";
import { handleParseResume } from "./handlers/parse-resume";

export type QueueJob = {
  type: "parse-resume";
  resumeId: string;
  userId: string;
};

function isParseResumeJob(value: unknown): value is QueueJob {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    v.type === "parse-resume" &&
    typeof v.resumeId === "string" &&
    typeof v.userId === "string"
  );
}

export async function queueConsumer(
  batch: MessageBatch<unknown>,
  env: AppEnv["Bindings"],
): Promise<void> {
  for (const message of batch.messages) {
    try {
      const body = message.body;
      if (isParseResumeJob(body)) {
        await handleParseResume(
          { resumeId: body.resumeId, userId: body.userId },
          env,
        );
        message.ack();
      } else {
        console.warn(
          JSON.stringify({ event: "queue_unknown_message", body }),
        );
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
