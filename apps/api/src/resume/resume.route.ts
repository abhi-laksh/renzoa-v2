import { Hono } from "hono";
import { APIError } from "better-auth/api";
import { createDb } from "../db/index";
import { createLlmClient } from "../lib/llm";
import { createR2Storage } from "../lib/storage/r2";
import { ERROR_CODES } from "../common/constants";
import type { AppEnv } from "../common/types";
import { fail, ok } from "../common/utils";
import { createAuthService } from "../auth/auth.service";
import { createAuthRepository } from "../auth/auth.repository";
import { createBetterAuth } from "../lib/better-auth";
import { createResumeRepository } from "./resume.repository";
import { createResumeService } from "./resume.service";
import { parseListResumesQuery } from "./resume.validator";
import type { ResumeRouteDependencies } from "./resume.types";

const PDF_MIME_TYPE = "application/pdf";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

function getDependencies(env: AppEnv["Bindings"]): ResumeRouteDependencies {
  const db = createDb(env);
  const storage = createR2Storage(env.FILES);
  const llm = createLlmClient(env.ANTHROPIC_API_KEY);
  const repository = createResumeRepository(db);
  const service = createResumeService(repository, storage, async (resumeId, fileKey) => {
    await env.TASK_QUEUE.send({ type: "parse-resume", resumeId, fileKey });
  });

  return { service };
}

async function requireSession(env: AppEnv["Bindings"], headers: Headers) {
  const db = createDb(env);
  const auth = createBetterAuth(env);
  const authRepository = createAuthRepository(db);
  const authService = createAuthService(auth, authRepository);
  return authService.requireCurrentSession(headers);
}

export function createResumeRouter(
  resolveDependencies: (env: AppEnv["Bindings"]) => ResumeRouteDependencies = getDependencies,
) {
  const router = new Hono<AppEnv>();

  router.post("/upload", async (c) => {
    const session = await requireSession(c.env, c.req.raw.headers);
    const requestId = c.req.header("cf-ray") ?? c.req.header("x-request-id");

    const formData = await c.req.formData();
    const file = formData.get("file");
    const titleField = formData.get("title");

    if (!file || typeof file === "string") {
      return c.json(
        fail(ERROR_CODES.invalidFileType, "A PDF file is required.", undefined, requestId),
        400,
      );
    }

    const fileObj = file as File;

    if (fileObj.type !== PDF_MIME_TYPE && !fileObj.name.toLowerCase().endsWith(".pdf")) {
      return c.json(
        fail(ERROR_CODES.invalidFileType, "Only PDF files are accepted.", undefined, requestId),
        400,
      );
    }

    if (fileObj.size > MAX_FILE_SIZE) {
      return c.json(
        fail(
          ERROR_CODES.fileTooLarge,
          "File exceeds the maximum allowed size of 5MB.",
          undefined,
          requestId,
        ),
        400,
      );
    }

    const { service } = resolveDependencies(c.env);
    const fileBuffer = await fileObj.arrayBuffer();
    const resume = await service.uploadResume({
      userId: session.user.id,
      fileBuffer,
      fileName: fileObj.name,
      title: typeof titleField === "string" ? titleField : undefined,
    });

    return c.json(
      ok({
        id: resume.id,
        title: resume.title,
        status: resume.status,
        sourceType: resume.sourceType,
        createdAt: resume.createdAt,
      }),
      201,
    );
  });

  router.get("/", async (c) => {
    const session = await requireSession(c.env, c.req.raw.headers);
    const query = parseListResumesQuery({
      page: c.req.query("page"),
      limit: c.req.query("limit"),
      status: c.req.query("status"),
    });

    const { service } = resolveDependencies(c.env);
    const result = await service.listResumes(session.user.id, query);

    return c.json({
      ...ok(result.items),
      pagination: result.pagination,
    });
  });

  router.get("/:id", async (c) => {
    const session = await requireSession(c.env, c.req.raw.headers);
    const { id } = c.req.param();
    const { service } = resolveDependencies(c.env);

    const resume = await service.getResume(id, session.user.id);
    return c.json(ok(resume));
  });

  router.delete("/:id", async (c) => {
    const session = await requireSession(c.env, c.req.raw.headers);
    const { id } = c.req.param();
    const { service } = resolveDependencies(c.env);

    await service.deleteResume(id, session.user.id);
    return c.json(ok({ deleted: true }));
  });

  router.get("/:id/download", async (c) => {
    const session = await requireSession(c.env, c.req.raw.headers);
    const { id } = c.req.param();
    const { service } = resolveDependencies(c.env);

    const { buffer, fileName } = await service.downloadOriginalFile(id, session.user.id);

    return new Response(buffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
      },
    });
  });

  router.onError((error, c) => {
    if (error instanceof APIError) {
      const requestId = c.req.header("cf-ray") ?? c.req.header("x-request-id");
      const payload = error.body && typeof error.body === "object" ? error.body : {};
      const code =
        "code" in payload && typeof payload.code === "string"
          ? payload.code
          : error.status === "UNAUTHORIZED"
            ? ERROR_CODES.unauthorized
            : error.status === "FORBIDDEN"
              ? ERROR_CODES.forbidden
              : error.status === "NOT_FOUND"
                ? ERROR_CODES.notFound
                : ERROR_CODES.internalError;

      const status =
        error.status === "UNAUTHORIZED"
          ? 401
          : error.status === "FORBIDDEN"
            ? 403
            : error.status === "NOT_FOUND"
              ? 404
              : error.status === "BAD_REQUEST"
                ? 400
                : 500;

      return c.json(
        fail(
          code,
          "message" in payload && typeof payload.message === "string"
            ? payload.message
            : "An error occurred.",
          payload,
          requestId,
        ),
        status,
      );
    }

    throw error;
  });

  return router;
}
