import { Hono } from "hono";
import type { Context } from "hono";
import { zValidator } from "@hono/zod-validator";
import { createDb } from "../db/index";
import { createBetterAuth } from "../lib/better-auth";
import { createAuthRepository } from "../auth/auth.repository";
import { createAuthService } from "../auth/auth.service";
import { ERROR_CODES } from "../common/constants";
import type { AppEnv } from "../common/types";
import { fail, ok } from "../common/utils";
import { createResumeRepository } from "./resume.repository";
import { createResumeService } from "./resume.service";
import { listResumesQuerySchema } from "./resume.schema";

function getRequestId(c: Context<AppEnv>) {
  return c.req.header("cf-ray") ?? c.req.header("x-request-id");
}

async function getAuthUser(c: Context<AppEnv>) {
  const auth = createBetterAuth(c.env);
  const db = createDb(c.env);
  const authRepository = createAuthRepository(db);
  const authService = createAuthService(auth, authRepository);
  return authService.requireCurrentSession(c.req.raw.headers);
}

export function createResumeRouter() {
  const router = new Hono<AppEnv>();

  router.post("/upload", async (c) => {
    const requestId = getRequestId(c);

    let session: Awaited<ReturnType<typeof getAuthUser>>;
    try {
      session = await getAuthUser(c);
    } catch {
      return c.json(fail(ERROR_CODES.unauthorized, "Authentication is required.", undefined, requestId), 401);
    }

    const formData = await c.req.formData();
    const file = formData.get("file");
    const titleField = formData.get("title");

    if (!file || typeof file === "string" || !("arrayBuffer" in file)) {
      return c.json(fail(ERROR_CODES.invalidFileType, "A PDF file is required.", undefined, requestId), 400);
    }

    const title = typeof titleField === "string" ? titleField.slice(0, 100) : undefined;

    const db = createDb(c.env);
    const repository = createResumeRepository(db);
    const service = createResumeService(repository);

    try {
      const resume = await service.upload({
        userId: session.user.id,
        file,
        title,
        queue: c.env.TASK_QUEUE,
        bucket: c.env.FILES,
      });
      return c.json(ok(resume), 201);
    } catch (error) {
      if (error instanceof Error) {
        const code = (error as NodeJS.ErrnoException).code;
        if (code === ERROR_CODES.invalidFileType) {
          return c.json(fail(code, error.message, undefined, requestId), 400);
        }
        if (code === ERROR_CODES.fileTooLarge) {
          return c.json(fail(code, error.message, undefined, requestId), 400);
        }
      }
      throw error;
    }
  });

  router.get("/", zValidator("query", listResumesQuerySchema), async (c) => {
    const requestId = getRequestId(c);

    let session: Awaited<ReturnType<typeof getAuthUser>>;
    try {
      session = await getAuthUser(c);
    } catch {
      return c.json(fail(ERROR_CODES.unauthorized, "Authentication is required.", undefined, requestId), 401);
    }

    const { page, limit, status } = c.req.valid("query");
    const db = createDb(c.env);
    const repository = createResumeRepository(db);
    const service = createResumeService(repository);

    const { items, total } = await service.list(session.user.id, { page, limit, status });

    return c.json(
      ok({
        data: items,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      }),
    );
  });

  router.get("/:id", async (c) => {
    const requestId = getRequestId(c);

    let session: Awaited<ReturnType<typeof getAuthUser>>;
    try {
      session = await getAuthUser(c);
    } catch {
      return c.json(fail(ERROR_CODES.unauthorized, "Authentication is required.", undefined, requestId), 401);
    }

    const { id } = c.req.param();
    const db = createDb(c.env);
    const repository = createResumeRepository(db);
    const service = createResumeService(repository);

    try {
      const resume = await service.getById(id, session.user.id);
      return c.json(ok(resume));
    } catch (error) {
      if (error instanceof Error) {
        const code = (error as NodeJS.ErrnoException).code;
        if (code === "RESUME_NOT_FOUND") {
          const raw = await repository.findById(id);
          if (raw && raw.userId !== session.user.id) {
            return c.json(fail(ERROR_CODES.forbidden, "Access denied.", undefined, requestId), 403);
          }
          return c.json(fail(ERROR_CODES.notFound, "Resume not found.", undefined, requestId), 404);
        }
      }
      throw error;
    }
  });

  router.delete("/:id", async (c) => {
    const requestId = getRequestId(c);

    let session: Awaited<ReturnType<typeof getAuthUser>>;
    try {
      session = await getAuthUser(c);
    } catch {
      return c.json(fail(ERROR_CODES.unauthorized, "Authentication is required.", undefined, requestId), 401);
    }

    const { id } = c.req.param();
    const db = createDb(c.env);
    const repository = createResumeRepository(db);
    const service = createResumeService(repository);

    try {
      await service.deleteById(id, session.user.id, c.env.FILES);
      return c.json(ok({ deleted: true }));
    } catch (error) {
      if (error instanceof Error) {
        const code = (error as NodeJS.ErrnoException).code;
        if (code === "RESUME_NOT_FOUND") {
          const raw = await repository.findById(id);
          if (raw && raw.userId !== session.user.id) {
            return c.json(fail(ERROR_CODES.forbidden, "Access denied.", undefined, requestId), 403);
          }
          return c.json(fail(ERROR_CODES.notFound, "Resume not found.", undefined, requestId), 404);
        }
      }
      throw error;
    }
  });

  router.get("/:id/download", async (c) => {
    const requestId = getRequestId(c);

    let session: Awaited<ReturnType<typeof getAuthUser>>;
    try {
      session = await getAuthUser(c);
    } catch {
      return c.json(fail(ERROR_CODES.unauthorized, "Authentication is required.", undefined, requestId), 401);
    }

    const { id } = c.req.param();
    const db = createDb(c.env);
    const repository = createResumeRepository(db);
    const service = createResumeService(repository);

    try {
      const resume = await repository.findByIdAndUserId(id, session.user.id);
      if (!resume) {
        const raw = await repository.findById(id);
        if (raw) {
          return c.json(fail(ERROR_CODES.forbidden, "Access denied.", undefined, requestId), 403);
        }
        return c.json(fail(ERROR_CODES.notFound, "Resume not found.", undefined, requestId), 404);
      }

      const object = await service.downloadFile(id, session.user.id, c.env.FILES);
      const filename = resume.originalFileName ?? "resume.pdf";

      return new Response(object.body, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${filename}"`,
        },
      });
    } catch (error) {
      if (error instanceof Error) {
        const code = (error as NodeJS.ErrnoException).code;
        if (code === "RESUME_NOT_FOUND") {
          return c.json(fail(ERROR_CODES.notFound, "Resume or file not found.", undefined, requestId), 404);
        }
      }
      throw error;
    }
  });

  return router;
}
