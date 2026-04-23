import type { AppEnv } from "../common/types";
import { handleParseResume, type ParseResumeMessage } from "./handlers/parse-resume";

interface QueueMessage {
  type: string;
  [key: string]: unknown;
}

export async function handleQueueMessage(
  message: Message,
  env: AppEnv["Bindings"],
): Promise<void> {
  const body = message.body as QueueMessage;

  switch (body.type) {
    case "parse-resume":
      await handleParseResume(body as unknown as ParseResumeMessage, env);
      message.ack();
      break;

    default:
      console.warn(JSON.stringify({ event: "unknown-queue-message-type", type: body.type }));
      message.ack();
  }
}

export async function handleQueueBatch(
  batch: MessageBatch,
  env: AppEnv["Bindings"],
): Promise<void> {
  for (const message of batch.messages) {
    try {
      await handleQueueMessage(message, env);
    } catch (error) {
      console.error(
        JSON.stringify({
          event: "queue-message-failed",
          messageId: message.id,
          error: error instanceof Error ? error.message : String(error),
        }),
      );
      message.retry();
    }
  }
}
