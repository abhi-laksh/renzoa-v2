import { APIError } from "better-auth/api";
import { ERROR_CODES } from "../common/constants";
import { constantTimeEqual, generateNumericCode, sha256Hex } from "../lib/otp/crypto";
import { validateAuthSessionEnvelope } from "./auth.validator";
import type { OtpKvRecord } from "./otp.dto";
import type {
  OtpConfig,
  OtpRepository,
  OtpSender,
  OtpService,
  VerifyOtpInput,
} from "./otp.types";

interface CreateOtpServiceOptions {
  config: OtpConfig;
  repository: OtpRepository;
  sender: OtpSender;
  /**
   * Name of the cookie better-auth looks for when `getSession` is called.
   * Defaults to better-auth's built-in name so `auth.api.getSession` picks
   * up sessions issued by this service transparently.
   */
  sessionCookieName?: string;
  now?: () => Date;
}

const DEFAULT_SESSION_COOKIE_NAME = "better-auth.session_token";

function buildSessionCookie(name: string, token: string, maxAgeSeconds: number) {
  const attributes = [
    `${name}=${token}`,
    "Path=/",
    "HttpOnly",
    "Secure",
    "SameSite=Lax",
    `Max-Age=${maxAgeSeconds}`,
  ];
  return attributes.join("; ");
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function createOtpService({
  config,
  repository,
  sender,
  sessionCookieName = DEFAULT_SESSION_COOKIE_NAME,
  now = () => new Date(),
}: CreateOtpServiceOptions): OtpService {
  async function requestOtp({ email }: { email: string }) {
    const normalized = normalizeEmail(email);
    const existing = await repository.readKvRecord(normalized);

    if (existing) {
      const createdAtMs = Date.parse(existing.createdAt);
      const ageSeconds = (now().getTime() - createdAtMs) / 1000;
      if (Number.isFinite(ageSeconds) && ageSeconds < config.resendCooldownSeconds) {
        throw new APIError("TOO_MANY_REQUESTS", {
          code: ERROR_CODES.otpCooldown,
          message: "Please wait before requesting another code.",
        });
      }
    }

    const code = generateNumericCode(config.length);
    const hash = await sha256Hex(code);
    const createdAt = now();
    const expiresAt = new Date(createdAt.getTime() + config.ttlSeconds * 1000);
    const record: OtpKvRecord = {
      hash,
      createdAt: createdAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
      attempts: 0,
    };

    await repository.writeKvRecord(normalized, record, config.ttlSeconds);

    try {
      await sender.send(normalized, code);
    } catch (error) {
      await repository.deleteKvRecord(normalized);
      throw new APIError("INTERNAL_SERVER_ERROR", {
        code: ERROR_CODES.internalError,
        message: "Could not send verification code.",
        cause: error instanceof Error ? error.message : String(error),
      });
    }
  }

  async function verifyOtp(input: VerifyOtpInput) {
    const normalized = normalizeEmail(input.email);
    const record = await repository.readKvRecord(normalized);

    if (!record) {
      throw new APIError("BAD_REQUEST", {
        code: ERROR_CODES.otpExpired,
        message: "Verification code has expired.",
      });
    }

    const expiresAtMs = Date.parse(record.expiresAt);
    if (!Number.isFinite(expiresAtMs) || expiresAtMs < now().getTime()) {
      await repository.deleteKvRecord(normalized);
      throw new APIError("BAD_REQUEST", {
        code: ERROR_CODES.otpExpired,
        message: "Verification code has expired.",
      });
    }

    const submittedHash = await sha256Hex(input.code);

    if (!constantTimeEqual(submittedHash, record.hash)) {
      const nextAttempts = record.attempts + 1;
      if (nextAttempts >= config.maxAttempts) {
        await repository.deleteKvRecord(normalized);
        throw new APIError("TOO_MANY_REQUESTS", {
          code: ERROR_CODES.otpTooManyAttempts,
          message: "Too many invalid attempts. Request a new code.",
        });
      }
      await repository.writeKvRecord(
        normalized,
        { ...record, attempts: nextAttempts },
        Math.max(1, Math.ceil((expiresAtMs - now().getTime()) / 1000)),
      );
      throw new APIError("BAD_REQUEST", {
        code: ERROR_CODES.otpInvalid,
        message: "Invalid verification code.",
      });
    }

    await repository.deleteKvRecord(normalized);

    const user = await repository.upsertUserByEmail(normalized);
    const sessionExpiresAt = new Date(now().getTime() + config.sessionTtlSeconds * 1000);
    const session = await repository.createSession({
      userId: user.id,
      ipAddress: input.ipAddress,
      userAgent: input.userAgent,
      expiresAt: sessionExpiresAt,
    });

    const envelope = validateAuthSessionEnvelope({
      user,
      session: {
        id: session.id,
        expiresAt: session.expiresAt,
        token: session.token,
        createdAt: session.createdAt,
        updatedAt: session.updatedAt,
        ipAddress: session.ipAddress ?? null,
        userAgent: session.userAgent ?? null,
      },
    });

    const cookie = buildSessionCookie(
      sessionCookieName,
      session.token,
      config.sessionTtlSeconds,
    );

    return { envelope, cookie };
  }

  return { requestOtp, verifyOtp };
}
