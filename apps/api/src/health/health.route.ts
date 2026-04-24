import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { APP_NAME, APP_VERSION } from "../common/constants";
import { jsonContent } from "../common/openapi";
import type { AppEnv } from "../common/types";
import { ok } from "../common/utils";

const healthSchema = z
  .object({
    name: z.string(),
    version: z.string(),
    status: z.literal("ok"),
  })
  .openapi("Health");

const healthRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Health"],
  summary: "Health check",
  responses: {
    200: jsonContent(healthSchema, "API is healthy"),
  },
});

export function createHealthRouter() {
  const health = new OpenAPIHono<AppEnv>();

  health.openapi(healthRoute, (c) =>
    c.json(
      ok({
        name: APP_NAME,
        version: APP_VERSION,
        status: "ok" as const,
      }),
    ),
  );

  return health;
}
