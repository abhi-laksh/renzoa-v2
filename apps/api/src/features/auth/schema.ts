import { z } from "zod";

export const googleSignInInput = z.object({
  code: z.string().min(10),
});

export const devSignInInput = z.object({
  email: z.string().email(),
  name: z.string().optional(),
});

export const userSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string().nullable(),
  picture: z.string().nullable(),
});

export const sessionSchema = z.object({
  sessionToken: z.string(),
  user: userSchema,
});

export type User = z.infer<typeof userSchema>;
export type Session = z.infer<typeof sessionSchema>;

export const sessionPayloadSchema = z.object({
  sub: z.string(),
  email: z.string(),
  iat: z.number(),
  exp: z.number(),
});

export type SessionPayload = z.infer<typeof sessionPayloadSchema>;

export const googleClaimsSchema = z.object({
  sub: z.string(),
  email: z.string(),
  email_verified: z.boolean(),
  name: z.string().optional(),
  picture: z.string().optional(),
  iss: z.string(),
  aud: z.string(),
  exp: z.number(),
});

export type GoogleClaims = z.infer<typeof googleClaimsSchema>;
