import { createApp } from "./app";
import { queueConsumer } from "./queue/consumer";
import type { Env } from "./trpc/context";

const app = createApp();

export default {
  fetch: app.fetch,
  async queue(batch: MessageBatch<unknown>, env: Env) {
    await queueConsumer(batch, env);
  },
};
