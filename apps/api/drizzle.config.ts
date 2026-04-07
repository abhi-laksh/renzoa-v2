import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./migrations",
  schema: ["./src/db/schema.ts", "./src/db/auth-schema.ts"],
  dialect: "sqlite",
  driver: "d1-http",
  dbCredentials: {
    accountId: "CLOUDFLARE_ACCOUNT_ID",
    databaseId: "00000000-0000-0000-0000-000000000000",
    token: "CLOUDFLARE_API_TOKEN",
  },
});
