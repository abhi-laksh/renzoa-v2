import { APIError } from "better-auth/api";
import { ERROR_CODES } from "../common/constants";
import type { AuthSessionEnvelopeDto } from "./auth.dto";
import { validateAuthSessionEnvelope } from "./auth.validator";
import type { AuthRepository, AuthService } from "./auth.types";

interface AuthApiLike {
  api: {
    getSession: (input: { headers: Headers }) => Promise<unknown>;
  };
}

function isSessionRecord(
  value: unknown,
): value is {
  user: {
    id: string;
  };
  session: {
    id: string;
    expiresAt: Date | string;
    token?: string | null;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    ipAddress?: string | null;
    userAgent?: string | null;
  };
} {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return Boolean(
    candidate.user &&
      typeof candidate.user === "object" &&
      candidate.session &&
      typeof candidate.session === "object",
  );
}

function normalizeDate(value: Date | string | undefined) {
  if (!value) {
    return undefined;
  }

  return value instanceof Date ? value.toISOString() : value;
}

export function createAuthService(
  auth: AuthApiLike,
  repository: AuthRepository,
): AuthService {
  async function getCurrentSession(headers: Headers): Promise<AuthSessionEnvelopeDto | null> {
    const result = await auth.api.getSession({ headers });

    if (!isSessionRecord(result)) {
      return null;
    }

    const user = await repository.findUserById(result.user.id);

    if (!user) {
      return null;
    }

    return validateAuthSessionEnvelope({
      user,
      session: {
        id: result.session.id,
        expiresAt: normalizeDate(result.session.expiresAt) ?? new Date(0).toISOString(),
        token: result.session.token ?? null,
        createdAt: normalizeDate(result.session.createdAt),
        updatedAt: normalizeDate(result.session.updatedAt),
        ipAddress: result.session.ipAddress ?? null,
        userAgent: result.session.userAgent ?? null,
      },
    });
  }

  return {
    getCurrentSession,
    async requireCurrentSession(headers) {
      const session = await getCurrentSession(headers);

      if (!session) {
        throw new APIError("UNAUTHORIZED", {
          code: ERROR_CODES.unauthorized,
          message: "Authentication is required.",
        });
      }

      return session;
    },
  };
}
