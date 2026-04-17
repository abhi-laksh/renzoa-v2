import { Hono } from "hono";
import { createDb } from "../db/index";
import { createBetterAuth } from "../lib/better-auth";
import { createAuthService } from "../auth/auth.service";
import { createAuthRepository } from "../auth/auth.repository";
import type { AppEnv } from "../common/types";
import { fail, ok } from "../common/utils";
import { validateListResumesQuery } from "./resume.validator";
import { createResumeRepository } from "./resume.repository";
import { createResumeService, ResumeError } from "./resume.service";
import type { ResumeRouteDependencies } from "./resume.types";

function getDependencies(env: AppEnv["Bindings"]): ResumeRouteDependencies {
  const db = createDb(env);
  const repository = createResumeRepository(db);
  const service = createResumeService({
    repository,
    files: env.FILES,
    queue: env.TASK_QUEUE,
  });

  return { db, service };
}

export function createResumeRouter(
  resolveDependencies: (env: AppEnv["Bindings"]) => ResumeRouteDependencies = getDependencies,
) {
  const router = new Hono<AppEnv>();

  router.post("/upload", async (c) => {
    const auth = createBetterAuth(c.env);
    const authRepo = createAuthRepository(createDb(c.env));
    const authService = createAuthService(auth, authRepo);
    const session = await authService.requireCurrentSession(c.req.raw.headers);

    const { service } = resolveDependencies(c.env);

    const formData = await c.req.formData();
    const file = formData.get("file");
    const titleRaw = formData.get("title");

    if (!file || typeof file === "string") {
      return c.json(fail("INVALID_FILE_TYPE", "A PDF file is required."), 400);
    }

    try {
      const result = await service.uploadResume({
        userId: session.user.id,
        file,
        title: typeof titleRaw === "string" ? titleRaw : undefined,
      });

      return c.json(ok(result), 201);
    } catch (err) {
      if (err instanceof ResumeError) {
        return c.json(fail(err.code, err.message), err.status as 400 | 401 | 403 | 404 | 429);
      }
      throw err;
    }
  });

  router.get("/", async (c) => {
    const auth = createBetterAuth(c.env);
    const authRepo = createAuthRepository(createDb(c.env));
    const authService = createAuthService(auth, authRepo);
    const session = await authService.requireCurrentSession(c.req.raw.headers);

    const { service } = resolveDependencies(c.env);

    const rawQuery = {
      page: c.req.query("page"),
      limit: c.req.query("limit"),
      status: c.req.query("status"),
    };

    const query = validateListResumesQuery(
      Object.fromEntries(Object.entries(rawQuery).filter(([, v]) => v !== undefined)),
    );

    const result = await service.listResumes(session.user.id, query);
    return c.json(ok(result));
  });

  router.get("/:id", async (c) => {
    const auth = createBetterAuth(c.env);
    const authRepo = createAuthRepository(createDb(c.env));
    const authService = createAuthService(auth, authRepo);
    const session = await authService.requireCurrentSession(c.req.raw.headers);

    const { service } = resolveDependencies(c.env);

    try {
      const resume = await service.getResumeDetail(c.req.param("id"), session.user.id);
      return c.json(ok(resume));
    } catch (err) {
      if (err instanceof ResumeError) {
        return c.json(fail(err.code, err.message), err.status as 400 | 401 | 403 | 404);
      }
      throw err;
    }
  });

  router.delete("/:id", async (c) => {
    const auth = createBetterAuth(c.env);
    const authRepo = createAuthRepository(createDb(c.env));
    const authService = createAuthService(auth, authRepo);
    const session = await authService.requireCurrentSession(c.req.raw.headers);

    const { service } = resolveDependencies(c.env);

    try {
      await service.deleteResume(c.req.param("id"), session.user.id);
      return c.json(ok({ deleted: true }));
    } catch (err) {
      if (err instanceof ResumeError) {
        return c.json(fail(err.code, err.message), err.status as 400 | 401 | 403 | 404);
      }
      throw err;
    }
  });

  router.get("/:id/download", async (c) => {
    const auth = createBetterAuth(c.env);
    const authRepo = createAuthRepository(createDb(c.env));
    const authService = createAuthService(auth, authRepo);
    const session = await authService.requireCurrentSession(c.req.raw.headers);

    const { service } = resolveDependencies(c.env);

    try {
      const { data, fileName } = await service.downloadResume(c.req.param("id"), session.user.id);
      return new Response(data, {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${fileName}"`,
        },
      });
    } catch (err) {
      if (err instanceof ResumeError) {
        return c.json(fail(err.code, err.message), err.status as 400 | 401 | 403 | 404);
      }
      throw err;
    }
  });

  return router;
}
