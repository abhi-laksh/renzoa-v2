import { OpenAPIHono } from "@hono/zod-openapi";
import { cors } from "hono/cors";
import { createAuthRouter } from "./auth/auth.route";
import { AUTH_PATHS, RESUME_PATHS } from "./common/constants";
import {
  createRateLimiter,
  globalErrorHandler,
  requestLogger,
} from "./common/middlewares";
import type { AppEnv } from "./common/types";
import { fail } from "./common/utils";
import { createDocsRouter } from "./docs/docs.route";
import { createHealthRouter } from "./health/health.route";
import { queueConsumer } from "./queue/consumer";
import { createResumeRouter } from "./resume/resume.route";

export function createApp() {
  const app = new OpenAPIHono<AppEnv>();

  app.use("*", requestLogger);
  app.use(
    "*",
    cors({
      origin: (origin, c) => {
        const webOrigin = c.env?.WEB_ORIGIN ?? "http://localhost:3000";
        const authOrigin = c.env?.BETTER_AUTH_URL ?? "http://localhost:8787";

        if (!origin) {
          return webOrigin;
        }

        return origin === webOrigin || origin === authOrigin ? origin : webOrigin;
      },
      allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowHeaders: ["Content-Type", "Authorization"],
      exposeHeaders: ["set-cookie"],
      credentials: true,
    }),
  );
  app.use(
    "*",
    createRateLimiter({
      windowMs: 60_000,
      limit: 3,
      skip: (c) =>
        c.req.path === "/health" ||
        c.req.path === "/docs" ||
        c.req.path === "/openapi.json" ||
        c.req.path.startsWith(RESUME_PATHS.basePath),
    }),
  );

  app.onError(globalErrorHandler);

  app.get("/debug/error", () => {
    throw new Error("Debug route failure");
  });

  app.route("/health", createHealthRouter());
  app.route(AUTH_PATHS.basePath, createAuthRouter());
  app.route(RESUME_PATHS.basePath, createResumeRouter());
  app.route("/", createDocsRouter(app));

  app.notFound((c) => {
    const requestId = c.req.header("cf-ray") ?? c.req.header("x-request-id");
    return c.json(
      fail("NOT_FOUND", `Route ${c.req.path} not found.`, undefined, requestId),
      404,
    );
  });

  return app;
}

const app = createApp();

export default {
  fetch: app.fetch,
  async queue(batch: MessageBatch<unknown>, env: AppEnv["Bindings"]) {
    await queueConsumer(batch, env);
  },
};
