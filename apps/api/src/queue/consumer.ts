import { createDb } from "../db/index";
import { createLlmClient } from "../lib/llm";
import { createR2Storage } from "../lib/storage/r2";
import type { AppEnv } from "../common/types";
import { handleParseResume } from "./handlers/parse-resume";

export interface QueueMessage {
  type: string;
  [key: string]: unknown;
}

export async function handleQueueBatch(
  batch: MessageBatch<QueueMessage>,
  env: AppEnv["Bindings"],
): Promise<void> {
  const db = createDb(env);
  const storage = createR2Storage(env.FILES);
  const llm = createLlmClient(env.ANTHROPIC_API_KEY);
  const deps = { db, storage, llm };

  for (const message of batch.messages) {
    try {
      const { type } = message.body;

      if (type === "parse-resume") {
        await handleParseResume(
          {
            resumeId: message.body.resumeId as string,
            fileKey: message.body.fileKey as string,
          },
          deps,
        );
        message.ack();
      } else {
        console.warn(JSON.stringify({ event: "queue.unknown-message-type", type }));
        message.ack();
      }
    } catch (error) {
      console.error(
        JSON.stringify({
          event: "queue.message-failed",
          error: error instanceof Error ? error.message : String(error),
        }),
      );
      message.retry();
    }
  }
}
