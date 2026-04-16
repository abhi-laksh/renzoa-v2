import { z } from "zod";

export const otpRequestSchema = z.object({
  email: z.string().email().max(254),
});

export const otpVerifySchema = z.object({
  email: z.string().email().max(254),
  code: z
    .string()
    .min(4)
    .max(12)
    .regex(/^\d+$/, "code must be numeric"),
});

export const otpKvRecordSchema = z.object({
  hash: z.string(),
  createdAt: z.string(),
  expiresAt: z.string(),
  attempts: z.number().int().nonnegative(),
});
