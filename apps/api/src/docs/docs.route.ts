import type { OpenAPIHono } from "@hono/zod-openapi";
import { Scalar } from "@scalar/hono-api-reference";
import { Hono } from "hono";
import { APP_VERSION } from "../common/constants";
import type { AppEnv } from "../common/types";

export function createDocsRouter(app: OpenAPIHono<AppEnv>) {
  const docs = new Hono<AppEnv>();

  app.doc("/openapi.json", {
    openapi: "3.1.0",
    info: {
      title: "Renzoa API",
      version: APP_VERSION,
    },
  });

  docs.get(
    "/docs",
    Scalar({
      url: "/openapi.json",
      pageTitle: "Renzoa API Reference",
    }),
  );

  return docs;
}
