import { authSessionEnvelopeSchema } from "./auth.schema";

export function validateAuthSessionEnvelope(payload: unknown) {
  return authSessionEnvelopeSchema.parse(payload);
}
