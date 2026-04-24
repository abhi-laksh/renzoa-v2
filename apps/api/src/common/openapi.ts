import { z } from "@hono/zod-openapi";

export const apiErrorSchema = z
  .object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
  })
  .openapi("ApiError");

export const apiMetaSchema = z
  .object({
    requestId: z.string().optional(),
    timestamp: z.string(),
  })
  .openapi("ApiMeta");

export function okEnvelope<T extends z.ZodType>(data: T) {
  return z.object({
    success: z.literal(true),
    data,
    error: z.null(),
    meta: apiMetaSchema,
  });
}

export const errorEnvelopeSchema = z
  .object({
    success: z.literal(false),
    data: z.null(),
    error: apiErrorSchema,
    meta: apiMetaSchema,
  })
  .openapi("ErrorEnvelope");

export const errorResponse = {
  content: {
    "application/json": {
      schema: errorEnvelopeSchema,
    },
  },
  description: "Error envelope",
};

export function jsonContent<T extends z.ZodType>(
  schema: T,
  description: string,
) {
  return {
    content: {
      "application/json": { schema: okEnvelope(schema) },
    },
    description,
  };
}
