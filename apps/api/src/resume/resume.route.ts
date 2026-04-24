import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { APIError } from "better-auth/api";
import { ZodError } from "zod";
import { createAuthRepository } from "../auth/auth.repository";
import { createAuthService } from "../auth/auth.service";
import type { AuthService } from "../auth/auth.types";
import { ERROR_CODES, RESUME_LIMITS } from "../common/constants";
import { createRateLimiter } from "../common/middlewares";
import { errorResponse, jsonContent } from "../common/openapi";
import type { AppEnv } from "../common/types";
import { fail, ok } from "../common/utils";
import { createDb } from "../db/index";
import { createBetterAuth } from "../lib/better-auth";
import { createResumeRepository } from "./resume.repository";
import {
  deleteResumeResponseSchema,
  listResumesQuerySchema,
  resumeDetailSchema,
  resumeListResponseSchema,
  resumeSummarySchema,
} from "./resume.schema";
import { createResumeService, type ResumeService } from "./resume.service";
import { parseListQuery, parseUploadForm } from "./resume.validator";

export interface ResumeRouteDependencies {
  authService: AuthService;
  resumeService: ResumeService;
}

function defaultResolve(env: AppEnv["Bindings"]): ResumeRouteDependencies {
  const db = createDb(env);
  const auth = createBetterAuth(env);
  const authRepo = createAuthRepository(db);
  const authService = createAuthService(auth, authRepo);
  const repository = createResumeRepository(db);
  const resumeService = createResumeService({
    repository,
    bucket: env.FILES,
    queue: env.TASK_QUEUE,
  });
  return { authService, resumeService };
}

const idParamSchema = z.object({
  id: z.string().openapi({ param: { name: "id", in: "path" } }),
});

const uploadFormSchema = z
  .object({
    file: z.instanceof(File).openapi({ type: "string", format: "binary" }),
    title: z.string().min(1).max(100).optional(),
  })
  .openapi("UploadResumeForm");

const uploadRoute = createRoute({
  method: "post",
  path: "/upload",
  tags: ["Resumes"],
  summary: "Upload a resume PDF",
  request: {
    body: {
      required: true,
      content: {
        "multipart/form-data": { schema: uploadFormSchema },
      },
    },
  },
  responses: {
    201: jsonContent(resumeSummarySchema, "Resume accepted for parsing"),
    400: errorResponse,
    401: errorResponse,
    429: errorResponse,
  },
});

const listRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Resumes"],
  summary: "List resumes for current user",
  request: { query: listResumesQuerySchema },
  responses: {
    200: jsonContent(resumeListResponseSchema, "Paginated resume list"),
    401: errorResponse,
  },
});

const detailRoute = createRoute({
  method: "get",
  path: "/{id}",
  tags: ["Resumes"],
  summary: "Get resume detail",
  request: { params: idParamSchema },
  responses: {
    200: jsonContent(resumeDetailSchema, "Resume detail"),
    401: errorResponse,
    404: errorResponse,
  },
});

const deleteRoute = createRoute({
  method: "delete",
  path: "/{id}",
  tags: ["Resumes"],
  summary: "Delete a resume",
  request: { params: idParamSchema },
  responses: {
    200: jsonContent(deleteResumeResponseSchema, "Resume deleted"),
    401: errorResponse,
    404: errorResponse,
  },
});

const downloadRoute = createRoute({
  method: "get",
  path: "/{id}/download",
  tags: ["Resumes"],
  summary: "Download the resume PDF",
  request: { params: idParamSchema },
  responses: {
    200: {
      description: "Resume PDF binary",
      content: {
        "application/pdf": {
          schema: { type: "string", format: "binary" },
        },
      },
    },
    401: errorResponse,
    404: errorResponse,
  },
});

export function createResumeRouter(
  resolveDependencies: (
    env: AppEnv["Bindings"],
  ) => ResumeRouteDependencies = defaultResolve,
) {
  const router = new OpenAPIHono<AppEnv>();

  const uploadLimiter = createRateLimiter({
    windowMs: RESUME_LIMITS.uploadRateWindowMs,
    limit: RESUME_LIMITS.uploadRateLimit,
  });

  router.use("/upload", uploadLimiter);

  router.openapi(uploadRoute, async (c) => {
    const { authService, resumeService } = resolveDependencies(c.env);
    const session = await authService.requireCurrentSession(c.req.raw.headers);

    let form: FormData;
    try {
      form = await c.req.formData();
    } catch {
      throw new APIError("BAD_REQUEST", {
        code: ERROR_CODES.badRequest,
        message: "Request must be multipart/form-data.",
      });
    }

    const file = form.get("file");
    if (
      !file ||
      typeof file === "string" ||
      typeof (file as Blob).arrayBuffer !== "function"
    ) {
      throw new APIError("BAD_REQUEST", {
        code: ERROR_CODES.badRequest,
        message: "File is required.",
      });
    }
    const blob = file as Blob & { name?: string };

    if (blob.size > RESUME_LIMITS.maxFileSizeBytes) {
      throw new APIError("BAD_REQUEST", {
        code: ERROR_CODES.fileTooLarge,
        message: "File exceeds 5MB limit.",
      });
    }

    const titleRaw = form.get("title");
    const parsed = parseUploadForm({
      title:
        typeof titleRaw === "string" && titleRaw.length > 0
          ? titleRaw
          : undefined,
    });

    const buffer = await blob.arrayBuffer();
    const result = await resumeService.uploadResume({
      userId: session.user.id,
      fileBuffer: buffer,
      fileName: blob.name ?? "resume.pdf",
      title: parsed.title,
    });

    return c.json(ok(result), 201);
  });

  router.openapi(listRoute, async (c) => {
    const { authService, resumeService } = resolveDependencies(c.env);
    const session = await authService.requireCurrentSession(c.req.raw.headers);

    const query = parseListQuery(
      Object.fromEntries(new URL(c.req.url).searchParams),
    );
    const result = await resumeService.listResumes({
      userId: session.user.id,
      page: query.page,
      limit: query.limit,
      status: query.status,
    });

    return c.json(ok(result), 200);
  });

  router.openapi(detailRoute, async (c) => {
    const { authService, resumeService } = resolveDependencies(c.env);
    const session = await authService.requireCurrentSession(c.req.raw.headers);
    const result = await resumeService.getResumeDetail({
      userId: session.user.id,
      resumeId: c.req.valid("param").id,
    });
    return c.json(ok(result), 200);
  });

  router.openapi(deleteRoute, async (c) => {
    const { authService, resumeService } = resolveDependencies(c.env);
    const session = await authService.requireCurrentSession(c.req.raw.headers);
    const result = await resumeService.deleteResume({
      userId: session.user.id,
      resumeId: c.req.valid("param").id,
    });
    return c.json(ok(result), 200);
  });

  router.openapi(downloadRoute, async (c) => {
    const { authService, resumeService } = resolveDependencies(c.env);
    const session = await authService.requireCurrentSession(c.req.raw.headers);
    const { object, fileName } = await resumeService.getDownload({
      userId: session.user.id,
      resumeId: c.req.valid("param").id,
    });

    return new Response(object.body, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName.replace(/"/g, "")}"`,
      },
    });
  });

  router.onError((error, c) => {
    const requestId = c.req.header("cf-ray") ?? c.req.header("x-request-id");

    if (error instanceof ZodError) {
      return c.json(
        fail(
          ERROR_CODES.badRequest,
          "Invalid request payload.",
          error.issues,
          requestId,
        ),
        400,
      );
    }

    if (error instanceof APIError) {
      const payload =
        error.body && typeof error.body === "object" ? error.body : {};
      const code =
        "code" in payload && typeof payload.code === "string"
          ? payload.code
          : error.status === "UNAUTHORIZED"
            ? ERROR_CODES.unauthorized
            : error.status === "FORBIDDEN"
              ? ERROR_CODES.forbidden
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
                : error.status === "TOO_MANY_REQUESTS"
                  ? 429
                  : 500;

      return c.json(
        fail(
          code,
          "message" in payload && typeof payload.message === "string"
            ? payload.message
            : "Request failed.",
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
