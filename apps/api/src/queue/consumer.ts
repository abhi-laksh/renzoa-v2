import type { AppEnv } from "../common/types";
import { handleParseResume, type ParseResumeMessage } from "./handlers/parse-resume";

interface QueueMessage {
  type: string;
  [key: string]: unknown;
}

export async function handleQueue(
  batch: MessageBatch<QueueMessage>,
  env: AppEnv["Bindings"],
): Promise<void> {
  for (const msg of batch.messages) {
    const body = msg.body;
    try {
      switch (body.type) {
        case "parse-resume":
          await handleParseResume(body as unknown as ParseResumeMessage, env);
          msg.ack();
          break;
        default:
          console.warn(JSON.stringify({ event: "unknown-queue-message-type", type: body.type }));
          msg.ack();
      }
    } catch (error) {
      console.error(
        JSON.stringify({
          event: "queue-handler-error",
          type: body.type,
          error: error instanceof Error ? error.message : "Unknown error",
        }),
      );
      msg.retry();
    }
  }
}
