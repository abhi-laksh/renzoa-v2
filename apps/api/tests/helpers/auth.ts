import { nanoid } from "nanoid";
import { users } from "../../src/db/schema";
import { signSession } from "../../src/features/auth/service";
import type { DrizzleD1 } from "../../src/db/client";

export async function createSignedInUser(
  db: DrizzleD1,
  jwtSecret: string,
  overrides: Partial<{ email: string; name: string }> = {},
): Promise<{ userId: string; token: string }> {
  const id = nanoid();
  const email = overrides.email ?? `user-${id}@test.dev`;
  const now = Date.now();

  await db.insert(users).values({
    id,
    googleSub: `sub-${id}`,
    email,
    name: overrides.name ?? "Test User",
    picture: null,
    createdAt: now,
    updatedAt: now,
  });

  const token = await signSession({ id, email, name: null, picture: null }, jwtSecret);
  return { userId: id, token };
}
