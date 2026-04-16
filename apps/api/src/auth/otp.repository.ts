import { eq } from "drizzle-orm";
import { sessions, users } from "../db/auth-schema";
import type { createDb } from "../db/index";
import type { OtpKvRecord } from "./otp.dto";
import { parseOtpKvRecord } from "./otp.validator";
import type { CreateSessionInput, OtpRepository } from "./otp.types";

function kvKey(email: string) {
  return `otp:${email.toLowerCase()}`;
}

function localPart(email: string) {
  const at = email.indexOf("@");
  return at > 0 ? email.slice(0, at) : email;
}

function randomHex(bytes: number) {
  const buffer = new Uint8Array(bytes);
  crypto.getRandomValues(buffer);
  return [...buffer].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function createOtpRepository(
  db: ReturnType<typeof createDb>,
  kv: KVNamespace,
): OtpRepository {
  return {
    async readKvRecord(email) {
      const raw = await kv.get(kvKey(email));
      if (!raw) {
        return null;
      }
      try {
        return parseOtpKvRecord(JSON.parse(raw));
      } catch {
        // Corrupt record — treat as missing and let caller overwrite/delete.
        return null;
      }
    },

    async writeKvRecord(email, record: OtpKvRecord, ttlSeconds) {
      await kv.put(kvKey(email), JSON.stringify(record), {
        expirationTtl: ttlSeconds,
      });
    },

    async deleteKvRecord(email) {
      await kv.delete(kvKey(email));
    },

    async upsertUserByEmail(email) {
      const normalized = email.toLowerCase();
      const existing = await db.query.users.findFirst({
        where: eq(users.email, normalized),
      });

      if (existing) {
        return {
          id: existing.id,
          name: existing.name,
          email: existing.email,
          emailVerified: existing.emailVerified,
          image: existing.image ?? null,
          createdAt: existing.createdAt.toISOString(),
          updatedAt: existing.updatedAt.toISOString(),
        };
      }

      const now = new Date();
      const id = crypto.randomUUID();
      await db.insert(users).values({
        id,
        email: normalized,
        name: localPart(normalized),
        emailVerified: true,
        image: null,
        createdAt: now,
        updatedAt: now,
      });

      return {
        id,
        name: localPart(normalized),
        email: normalized,
        emailVerified: true,
        image: null,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      };
    },

    async createSession(input: CreateSessionInput) {
      const now = new Date();
      const id = crypto.randomUUID();
      const token = randomHex(32);

      await db.insert(sessions).values({
        id,
        userId: input.userId,
        token,
        expiresAt: input.expiresAt,
        ipAddress: input.ipAddress,
        userAgent: input.userAgent,
        createdAt: now,
        updatedAt: now,
      });

      return {
        id,
        token,
        expiresAt: input.expiresAt.toISOString(),
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        ipAddress: input.ipAddress,
        userAgent: input.userAgent,
      };
    },
  };
}
