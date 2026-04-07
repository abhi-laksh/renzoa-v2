import { Scalar } from "@scalar/hono-api-reference";
import { Hono } from "hono";
import type { AppEnv } from "../common/types";
import { openApiDocument } from "./openapi";

export function createDocsRouter() {
  const docs = new Hono<AppEnv>();

  docs.get("/openapi.json", (c) => c.json(openApiDocument));
  docs.get(
    "/docs",
    Scalar({
      url: "/openapi.json",
      pageTitle: "Renzoa API Reference",
    }),
  );

  return docs;
}
