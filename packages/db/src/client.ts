import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";

export type DrizzleD1 = ReturnType<typeof drizzle<typeof schema>>;

export function createDb(d1: D1Database): DrizzleD1 {
  return drizzle(d1, { schema });
}
