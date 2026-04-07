import { Hono } from "hono";
import { APP_NAME, APP_VERSION } from "../common/constants";
import type { AppEnv } from "../common/types";
import { ok } from "../common/utils";

export function createHealthRouter() {
  const health = new Hono<AppEnv>();

  health.get("/", (c) =>
    c.json(
      ok({
        name: APP_NAME,
        version: APP_VERSION,
        status: "ok",
      }),
    ),
  );

  return health;
}
