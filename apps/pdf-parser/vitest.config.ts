import { defineWorkersConfig } from "@cloudflare/vitest-pool-workers/config";

export default defineWorkersConfig({
  test: {
    poolOptions: {
      workers: {
        wrangler: { configPath: "./wrangler.jsonc" },
        miniflare: {
          bindings: {
            OPENAI_API_KEY: "test-key",
            AI_MODEL: "gpt-4o-mini",
            ENV: "test",
          },
        },
      },
    },
    setupFiles: ["./src/__tests__/setup.ts"],
  },
});
