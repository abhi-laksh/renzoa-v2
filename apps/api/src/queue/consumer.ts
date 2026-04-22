import type { AppEnv } from "../common/types";
import {
  handleParseResume,
  type ParseResumeMessage,
} from "./handlers/parse-resume";

type QueueMessage = ParseResumeMessage;

export async function handleQueue(
  batch: MessageBatch<QueueMessage>,
  env: AppEnv["Bindings"],
): Promise<void> {
  for (const msg of batch.messages) {
    const body = msg.body;

    try {
      if (body.type === "parse-resume") {
        await handleParseResume(body, env);
        msg.ack();
      } else {
        console.warn(JSON.stringify({ event: "unknown-queue-message", type: (body as { type?: string }).type }));
        msg.ack();
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      console.error(JSON.stringify({ event: "queue-message-failed", error: errorMessage }));
      msg.retry();
    }
  }
}
