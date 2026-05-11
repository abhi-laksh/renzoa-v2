import { Hono } from "hono";
import { cors } from "hono/cors";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { errorMiddleware } from "./middleware/error";
import { appRouter } from "./trpc/router";
import {
  createContextFactory,
  type ContextOverrides,
  type Env,
} from "./trpc/context";

export interface CreateAppOptions {
  contextOverrides?: ContextOverrides;
}

export function createApp(opts: CreateAppOptions = {}): Hono<{ Bindings: Env }> {
  const app = new Hono<{ Bindings: Env }>();
  const buildContext = createContextFactory(opts.contextOverrides);

  app.use("*", errorMiddleware);

  app.use("*", (c, next) =>
    cors({
      origin: c.env.WEB_ORIGIN,
      credentials: true,
      allowHeaders: ["Content-Type", "Authorization"],
      allowMethods: ["GET", "POST", "OPTIONS"],
    })(c, next),
  );

  app.get("/health", (c) => c.json({ ok: true, env: c.env.ENV ?? "unknown" }));

  app.all("/trpc/*", async (c) => {
    return fetchRequestHandler({
      endpoint: "/trpc",
      req: c.req.raw,
      router: appRouter,
      createContext: () => buildContext(c),
      onError({ error, path }) {
        if (c.env.LOG_LEVEL === "debug") {
          console.error(`[trpc] ${path}: ${error.message}`);
        }
      },
    });
  });

  return app;
}
