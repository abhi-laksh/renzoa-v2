import { Hono } from "hono";
import { createBetterAuth } from "../lib/better-auth";
import { createDb } from "../db/index";
import { createAuthService } from "../auth/auth.service";
import { createAuthRepository } from "../auth/auth.repository";
import type { AppEnv } from "../common/types";
import { fail, ok } from "../common/utils";
import { ERROR_CODES } from "../common/constants";
import { createResumeRepository } from "./resume.repository";
import { createResumeService, ResumeError } from "./resume.service";
import { validateListResumesQuery, validateResumeParam } from "./resume.validator";

function getDependencies(env: AppEnv["Bindings"]) {
  const db = createDb(env);
  const auth = createBetterAuth(env);
  const authRepository = createAuthRepository(db);
  const authService = createAuthService(auth, authRepository);
  const resumeRepository = createResumeRepository(db);
  const resumeService = createResumeService(resumeRepository, env.FILES, env.TASK_QUEUE);
  return { authService, resumeService };
}

export function createResumeRouter() {
  const router = new Hono<AppEnv>();

  router.post("/upload", async (c) => {
    const { authService, resumeService } = getDependencies(c.env);
    const session = await authService.requireCurrentSession(c.req.raw.headers);
    const requestId = c.req.header("cf-ray") ?? c.req.header("x-request-id");

    const formData = await c.req.formData();
    const file = formData.get("file");
    const title = formData.get("title");

    const isFileEntry = file !== null && typeof file === "object" && typeof (file as unknown as File).arrayBuffer === "function";
    if (!isFileEntry) {
      return c.json(
        fail(ERROR_CODES.invalidFileType, "A PDF file is required.", undefined, requestId),
        400,
      );
    }

    const result = await resumeService.uploadResume({
      userId: session.user.id,
      file: file as unknown as File,
      title: typeof title === "string" ? title : undefined,
    });

    return c.json(ok(result, requestId), 201);
  });

  router.get("/", async (c) => {
    const { authService, resumeService } = getDependencies(c.env);
    const session = await authService.requireCurrentSession(c.req.raw.headers);
    const requestId = c.req.header("cf-ray") ?? c.req.header("x-request-id");

    const query = validateListResumesQuery({
      page: c.req.query("page"),
      limit: c.req.query("limit"),
      status: c.req.query("status"),
    });

    const result = await resumeService.listResumes(session.user.id, query);
    return c.json(ok(result, requestId));
  });

  router.get("/:id", async (c) => {
    const { authService, resumeService } = getDependencies(c.env);
    const session = await authService.requireCurrentSession(c.req.raw.headers);
    const requestId = c.req.header("cf-ray") ?? c.req.header("x-request-id");

    const { id } = validateResumeParam(c.req.param());
    const resume = await resumeService.getResume({ resumeId: id, userId: session.user.id });
    return c.json(ok(resume, requestId));
  });

  router.delete("/:id", async (c) => {
    const { authService, resumeService } = getDependencies(c.env);
    const session = await authService.requireCurrentSession(c.req.raw.headers);
    const requestId = c.req.header("cf-ray") ?? c.req.header("x-request-id");

    const { id } = validateResumeParam(c.req.param());
    await resumeService.deleteResume({ resumeId: id, userId: session.user.id });
    return c.json(ok({ deleted: true }, requestId));
  });

  router.get("/:id/download", async (c) => {
    const { authService, resumeService } = getDependencies(c.env);
    const session = await authService.requireCurrentSession(c.req.raw.headers);

    const { id } = validateResumeParam(c.req.param());
    const { body, fileName } = await resumeService.downloadResume({
      resumeId: id,
      userId: session.user.id,
    });

    return new Response(body, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
      },
    });
  });

  router.onError((error, c) => {
    const requestId = c.req.header("cf-ray") ?? c.req.header("x-request-id");

    if (error instanceof ResumeError) {
      return c.json(fail(error.code, error.message, undefined, requestId), error.status);
    }

    throw error;
  });

  return router;
}
