import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import type { AppEnv } from "../../common/types";
import { accounts, sessions, users, verifications } from "../../db/auth-schema";
import { createDb } from "../../db/index";
import { createBetterAuthOptions } from "./options";

export function createBetterAuth(env: AppEnv["Bindings"]) {
  const db = createDb(env);

  return betterAuth(
    createBetterAuthOptions(
      env,
      drizzleAdapter(db, {
        provider: "sqlite",
        schema: {
          account: accounts,
          session: sessions,
          user: users,
          verification: verifications,
        },
      }),
    ),
  );
}
