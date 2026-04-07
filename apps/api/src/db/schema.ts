import { sqliteTable, text } from "drizzle-orm/sqlite-core";

export const healthcheck = sqliteTable("healthcheck", {
  id: text("id").primaryKey(),
});
