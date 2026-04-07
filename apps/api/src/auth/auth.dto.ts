import type { z } from "zod";
import type {
  authSessionEnvelopeSchema,
  authSessionSchema,
  authUserSchema,
} from "./auth.schema";

export type AuthUserDto = z.infer<typeof authUserSchema>;
export type AuthSessionDto = z.infer<typeof authSessionSchema>;
export type AuthSessionEnvelopeDto = z.infer<typeof authSessionEnvelopeSchema>;
