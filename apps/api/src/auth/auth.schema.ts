import { z } from "zod";

export const authUserSchema = z.object({
  id: z.string(),
  name: z.string().nullable(),
  email: z.string().email().nullable(),
  emailVerified: z.boolean(),
  image: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const authSessionSchema = z.object({
  id: z.string(),
  expiresAt: z.string(),
  token: z.string().nullable().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
  ipAddress: z.string().nullable().optional(),
  userAgent: z.string().nullable().optional(),
});

export const authSessionEnvelopeSchema = z.object({
  user: authUserSchema,
  session: authSessionSchema,
});
