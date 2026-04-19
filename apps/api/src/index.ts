import { Hono } from "hono";
import { cors } from "hono/cors";
import { createAuthRouter } from "./auth/auth.route";
import { AUTH_PATHS } from "./common/constants";
import {
  createRateLimiter,
  globalErrorHandler,
  requestLogger,
} from "./common/middlewares";
import type { AppEnv } from "./common/types";
import { fail } from "./common/utils";
import { createDocsRouter } from "./docs/docs.route";
import { createHealthRouter } from "./health/health.route";
import { createResumeRouter } from "./resume/resume.route";
import { handleQueue } from "./queue/consumer";

export function createApp() {
  const app = new Hono<AppEnv>();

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
        c.req.path === "/openapi.json",
    }),
  );

  app.onError(globalErrorHandler);

  app.get("/debug/error", () => {
    throw new Error("Debug route failure");
  });

  app.route("/health", createHealthRouter());
  app.route("/", createDocsRouter());
  app.route(AUTH_PATHS.basePath, createAuthRouter());
  app.route("/resumes", createResumeRouter());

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

interface WorkerExports {
  fetch: typeof app.fetch;
  queue: (batch: MessageBatch<{ type: string; [key: string]: unknown }>, env: AppEnv["Bindings"]) => Promise<void>;
}

export default {
  fetch: app.fetch,
  queue: handleQueue,
} satisfies WorkerExports;
