import { eq } from "drizzle-orm";
import { users } from "../db/auth-schema";
import type { createDb } from "../db/index";
import type { AuthRepository } from "./auth.types";

export function createAuthRepository(db: ReturnType<typeof createDb>): AuthRepository {
  return {
    async findUserById(userId) {
      const record = await db.query.users.findFirst({
        where: eq(users.id, userId),
      });

      if (!record) {
        return null;
      }

      return {
        id: record.id,
        name: record.name,
        email: record.email,
        emailVerified: record.emailVerified,
        image: record.image ?? null,
        createdAt: record.createdAt.toISOString(),
        updatedAt: record.updatedAt.toISOString(),
      };
    },
  };
}
