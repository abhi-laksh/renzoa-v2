import type { AppEnv } from "../common/types";
import type { ParseResumeQueueMessage } from "../resume/resume.dto";
import { handleParseResume } from "./handlers/parse-resume";

interface QueueMessage {
  type: string;
  [key: string]: unknown;
}

export async function handleQueueBatch(
  batch: MessageBatch<QueueMessage>,
  env: AppEnv["Bindings"],
): Promise<void> {
  for (const message of batch.messages) {
    try {
      await dispatch(message.body as QueueMessage, env);
      message.ack();
    } catch (err) {
      console.error(
        JSON.stringify({
          event: "queue.error",
          messageType: message.body?.type,
          error: err instanceof Error ? err.message : "Unknown error",
        }),
      );
      message.retry();
    }
  }
}

async function dispatch(body: QueueMessage, env: AppEnv["Bindings"]): Promise<void> {
  switch (body.type) {
    case "parse-resume":
      await handleParseResume(body as unknown as ParseResumeQueueMessage, env);
      break;

    default:
      console.warn(JSON.stringify({ event: "queue.unknown_type", type: body.type }));
  }
}
