import { Hono } from "hono";
import { createDb } from "../db/index";
import { createBetterAuth } from "../lib/better-auth";
import { createR2Storage } from "../lib/storage/r2";
import { createAuthRepository } from "../auth/auth.repository";
import { createAuthService } from "../auth/auth.service";
import { ERROR_CODES } from "../common/constants";
import type { AppEnv } from "../common/types";
import { fail, ok } from "../common/utils";
import { createResumeRepository } from "./resume.repository";
import { createResumeService, ResumeError } from "./resume.service";
import {
  addSectionSchema,
  listResumesQuerySchema,
  reorderSectionsSchema,
  updateResumeTitleSchema,
  updateSectionSchema,
} from "./resume.schema";
import type { SectionType } from "./section.schema";

function getDeps(env: AppEnv["Bindings"]) {
  const db = createDb(env);
  const auth = createBetterAuth(env);
  const authRepo = createAuthRepository(db);
  const authService = createAuthService(auth, authRepo);
  const resumeRepo = createResumeRepository(db);
  const storage = createR2Storage(env.FILES);
  const resumeService = createResumeService(resumeRepo, storage);
  return { authService, resumeService };
}

function resumeErrorToStatus(error: ResumeError): number {
  const statusMap: Record<string, number> = {
    NOT_FOUND: 404,
    FORBIDDEN: 403,
    INVALID_FILE_TYPE: 400,
    FILE_TOO_LARGE: 400,
    DUPLICATE_SECTION: 400,
    INVALID_SECTION_TYPE: 400,
    INVALID_ORDER: 400,
    VALIDATION_ERROR: 400,
  };
  return statusMap[error.code] ?? 500;
}

export function createResumeRouter() {
  const router = new Hono<AppEnv>();

  router.post("/upload", async (c) => {
    const { authService, resumeService } = getDeps(c.env);
    const session = await authService.requireCurrentSession(c.req.raw.headers);

    const formData = await c.req.formData();
    const file = formData.get("file");
    const title = formData.get("title");

    if (!file || typeof (file as { arrayBuffer?: unknown }).arrayBuffer !== "function") {
      return c.json(fail("INVALID_FILE_TYPE", "A PDF file is required."), 400);
    }
    const uploadedFile = file as unknown as File;

    try {
      const resume = await resumeService.uploadResume({
        userId: session.user.id,
        file: uploadedFile,
        title: typeof title === "string" ? title : undefined,
        queue: c.env.TASK_QUEUE,
      });
      return c.json(ok(resume), 201);
    } catch (error) {
      if (error instanceof ResumeError) {
        return c.json(fail(error.code, error.message), resumeErrorToStatus(error) as 400 | 401 | 403 | 404 | 429 | 500);
      }
      throw error;
    }
  });

  router.get("/", async (c) => {
    const { authService, resumeService } = getDeps(c.env);
    const session = await authService.requireCurrentSession(c.req.raw.headers);

    const query = listResumesQuerySchema.safeParse({
      page: c.req.query("page"),
      limit: c.req.query("limit"),
      status: c.req.query("status"),
    });

    if (!query.success) {
      return c.json(fail("VALIDATION_ERROR", "Invalid query parameters."), 400);
    }

    const result = await resumeService.listResumes({
      userId: session.user.id,
      ...query.data,
    });
    return c.json(ok(result));
  });

  router.get("/:id", async (c) => {
    const { authService, resumeService } = getDeps(c.env);
    const session = await authService.requireCurrentSession(c.req.raw.headers);

    try {
      const { resume, sections } = await resumeService.getResume(c.req.param("id"), session.user.id);
      return c.json(ok({ ...resume, sections }));
    } catch (error) {
      if (error instanceof ResumeError) {
        return c.json(fail(error.code, error.message), resumeErrorToStatus(error) as 400 | 401 | 403 | 404 | 500);
      }
      throw error;
    }
  });

  router.patch("/:id", async (c) => {
    const { authService, resumeService } = getDeps(c.env);
    const session = await authService.requireCurrentSession(c.req.raw.headers);

    const body = await c.req.json().catch(() => null);
    const parsed = updateResumeTitleSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(fail("VALIDATION_ERROR", "title is required and must be 1–100 characters."), 400);
    }

    try {
      const updated = await resumeService.updateTitle(c.req.param("id"), session.user.id, parsed.data.title);
      return c.json(ok(updated));
    } catch (error) {
      if (error instanceof ResumeError) {
        return c.json(fail(error.code, error.message), resumeErrorToStatus(error) as 400 | 401 | 403 | 404 | 500);
      }
      throw error;
    }
  });

  router.delete("/:id", async (c) => {
    const { authService, resumeService } = getDeps(c.env);
    const session = await authService.requireCurrentSession(c.req.raw.headers);

    try {
      await resumeService.deleteResume(c.req.param("id"), session.user.id);
      return c.json(ok({ deleted: true }));
    } catch (error) {
      if (error instanceof ResumeError) {
        return c.json(fail(error.code, error.message), resumeErrorToStatus(error) as 400 | 401 | 403 | 404 | 500);
      }
      throw error;
    }
  });

  router.get("/:id/download", async (c) => {
    const { authService, resumeService } = getDeps(c.env);
    const session = await authService.requireCurrentSession(c.req.raw.headers);

    try {
      const { buffer, fileName } = await resumeService.downloadResume(c.req.param("id"), session.user.id);
      return new Response(buffer, {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${fileName}"`,
        },
      });
    } catch (error) {
      if (error instanceof ResumeError) {
        return c.json(fail(error.code, error.message), resumeErrorToStatus(error) as 400 | 401 | 403 | 404 | 500);
      }
      throw error;
    }
  });

  router.post("/:resumeId/sections", async (c) => {
    const { authService, resumeService } = getDeps(c.env);
    const session = await authService.requireCurrentSession(c.req.raw.headers);

    const body = await c.req.json().catch(() => null);
    const parsed = addSectionSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(fail("INVALID_SECTION_TYPE", "Invalid section type or data."), 400);
    }

    try {
      const section = await resumeService.addSection(
        c.req.param("resumeId"),
        session.user.id,
        parsed.data.type as SectionType,
        parsed.data.data,
      );
      return c.json(ok(section), 201);
    } catch (error) {
      if (error instanceof ResumeError) {
        return c.json(fail(error.code, error.message), resumeErrorToStatus(error) as 400 | 401 | 403 | 404 | 500);
      }
      throw error;
    }
  });

  router.patch("/:resumeId/sections/reorder", async (c) => {
    const { authService, resumeService } = getDeps(c.env);
    const session = await authService.requireCurrentSession(c.req.raw.headers);

    const body = await c.req.json().catch(() => null);
    const parsed = reorderSectionsSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(fail("INVALID_ORDER", "order must be a non-empty array of section IDs."), 400);
    }

    try {
      await resumeService.reorderSections(c.req.param("resumeId"), session.user.id, parsed.data.order);
      return c.json(ok({ reordered: true }));
    } catch (error) {
      if (error instanceof ResumeError) {
        return c.json(fail(error.code, error.message), resumeErrorToStatus(error) as 400 | 401 | 403 | 404 | 500);
      }
      throw error;
    }
  });

  router.patch("/:resumeId/sections/:sectionId", async (c) => {
    const { authService, resumeService } = getDeps(c.env);
    const session = await authService.requireCurrentSession(c.req.raw.headers);

    const body = await c.req.json().catch(() => null);
    const parsed = updateSectionSchema.safeParse(body);
    if (!parsed.success) {
      return c.json(fail("VALIDATION_ERROR", "data is required."), 400);
    }

    try {
      const section = await resumeService.updateSection(
        c.req.param("resumeId"),
        session.user.id,
        c.req.param("sectionId"),
        parsed.data.data,
      );
      return c.json(ok(section));
    } catch (error) {
      if (error instanceof ResumeError) {
        return c.json(fail(error.code, error.message), resumeErrorToStatus(error) as 400 | 401 | 403 | 404 | 500);
      }
      throw error;
    }
  });

  router.delete("/:resumeId/sections/:sectionId", async (c) => {
    const { authService, resumeService } = getDeps(c.env);
    const session = await authService.requireCurrentSession(c.req.raw.headers);

    try {
      await resumeService.deleteSection(
        c.req.param("resumeId"),
        session.user.id,
        c.req.param("sectionId"),
      );
      return c.json(ok({ deleted: true }));
    } catch (error) {
      if (error instanceof ResumeError) {
        return c.json(fail(error.code, error.message), resumeErrorToStatus(error) as 400 | 401 | 403 | 404 | 500);
      }
      throw error;
    }
  });

  return router;
}
