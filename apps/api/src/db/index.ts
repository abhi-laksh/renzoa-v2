import { drizzle } from "drizzle-orm/d1";
import type { AppEnv } from "../common/types";
import { accounts, sessions, users, verifications } from "./auth-schema";
import { healthcheck } from "./schema";

export function createDb(env: AppEnv["Bindings"]) {
  return drizzle(env.DB, {
    schema: {
      accounts,
      healthcheck,
      sessions,
      users,
      verifications,
    },
  });
}
