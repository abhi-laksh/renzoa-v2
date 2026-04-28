import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import type { DrizzleD1 } from "../../db/client";
import { users, type UserRow } from "../../db/schema";
import type { User } from "./schema";

export interface UpsertInput {
  sub: string;
  email: string;
  name?: string;
  picture?: string;
}

function toUser(row: UserRow): User {
  return { id: row.id, email: row.email, name: row.name, picture: row.picture };
}

export class AuthRepository {
  constructor(private db: DrizzleD1) {}

  async findByGoogleSub(sub: string): Promise<UserRow | null> {
    const rows = await this.db.select().from(users).where(eq(users.googleSub, sub)).limit(1);
    return rows[0] ?? null;
  }

  async findById(id: string): Promise<User | null> {
    const rows = await this.db.select().from(users).where(eq(users.id, id)).limit(1);
    return rows[0] ? toUser(rows[0]) : null;
  }

  async upsertByGoogleSub(input: UpsertInput): Promise<User> {
    const now = Date.now();
    const existing = await this.findByGoogleSub(input.sub);

    if (existing) {
      const changed =
        existing.email !== input.email ||
        existing.name !== (input.name ?? null) ||
        existing.picture !== (input.picture ?? null);

      if (changed) {
        const [updated] = await this.db
          .update(users)
          .set({
            email: input.email,
            name: input.name ?? null,
            picture: input.picture ?? null,
            updatedAt: now,
          })
          .where(eq(users.id, existing.id))
          .returning();
        return toUser(updated);
      }
      return toUser(existing);
    }

    const [inserted] = await this.db
      .insert(users)
      .values({
        id: nanoid(),
        googleSub: input.sub,
        email: input.email,
        name: input.name ?? null,
        picture: input.picture ?? null,
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    return toUser(inserted);
  }
}
