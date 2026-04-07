import type { BetterAuthOptions } from "better-auth";
import { AUTH_PATHS } from "../../common/constants";
import type { AppEnv } from "../../common/types";

export function createBetterAuthOptions(
  env: AppEnv["Bindings"],
  database: BetterAuthOptions["database"],
): BetterAuthOptions {
  return {
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    basePath: AUTH_PATHS.basePath,
    database,
    trustedOrigins: [env.WEB_ORIGIN, env.BETTER_AUTH_URL],
    emailAndPassword: {
      enabled: false,
    },
    socialProviders: {
      google: {
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
      },
    },
  };
}
