import { z } from "zod";
import type { AppEnv } from "../../common/types";
import type { OtpConfig } from "../../auth/otp.types";

const coerceInt = (fallback: number) =>
  z
    .union([z.string(), z.number()])
    .optional()
    .transform((v) => (v === undefined || v === "" ? fallback : Number(v)))
    .pipe(z.number().int().positive());

const otpConfigSchema = z.object({
  length: coerceInt(6),
  ttlSeconds: coerceInt(300),
  resendCooldownSeconds: coerceInt(60),
  maxAttempts: coerceInt(5),
  sessionTtlSeconds: coerceInt(60 * 60 * 24 * 7),
});

export function readOtpConfig(env: AppEnv["Bindings"]): OtpConfig {
  const parsed = otpConfigSchema.safeParse({
    length: env.OTP_LENGTH,
    ttlSeconds: env.OTP_TTL_SECONDS,
    resendCooldownSeconds: env.OTP_RESEND_COOLDOWN_SECONDS,
    maxAttempts: env.OTP_MAX_ATTEMPTS,
    sessionTtlSeconds: env.OTP_SESSION_TTL_SECONDS,
  });

  if (!parsed.success) {
    throw new Error(`Invalid OTP configuration: ${parsed.error.message}`);
  }

  if (!env.OTP_EMAIL_FROM || !env.OTP_EMAIL_PROVIDER_URL || !env.OTP_EMAIL_PROVIDER_KEY) {
    throw new Error(
      "OTP email provider is not configured: OTP_EMAIL_FROM, OTP_EMAIL_PROVIDER_URL, and OTP_EMAIL_PROVIDER_KEY are required.",
    );
  }

  return parsed.data;
}
