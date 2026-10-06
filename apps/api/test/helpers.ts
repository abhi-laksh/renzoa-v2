import { env } from "cloudflare:test";
import { createDb } from "../src/db/client";
import { createKv } from "../src/adapters/kv";
import { AuthRepository } from "../src/features/auth/repository";
import { ResumeRepository } from "../src/features/resume/repository";
import { JobsRepository } from "../src/features/jobs/repository";
import { ArtifactsRepository } from "../src/features/jobs/artifacts-repository";
import { signSession } from "../src/features/auth/service";
import type { AppContext } from "../src/trpc/context";
import type { User } from "../src/features/auth/schema";
import { appRouter } from "../src/trpc/router";

export interface SeededUser {
  user: User;
  token: string;
}

export async function seedUser(opts?: { email?: string; sub?: string }): Promise<SeededUser> {
  const db = createDb(env.DB);
  const repo = new AuthRepository(db);
  const sub = opts?.sub ?? crypto.randomUUID();
  const email = opts?.email ?? `${sub}@test.local`;
  const user = await repo.upsertByGoogleSub({ sub, email, name: "Tester" });
  const token = await signSession(user, env.JWT_SECRET);
  return { user, token };
}

export function buildCtx(user: User | null): AppContext {
  const db = createDb(env.DB);
  const kv = createKv(env.KV);
  return {
    honoCtx: {} as AppContext["honoCtx"],
    env,
    db,
    kv,
    user,
    authRepo: new AuthRepository(db),
    uploadRepo: {} as AppContext["uploadRepo"],
    resumeRepo: new ResumeRepository(db),
    jobsRepo: new JobsRepository(db),
    artifactsRepo: new ArtifactsRepository(db),
    ai: {} as AppContext["ai"],
    aiFactory: () => ({}) as AppContext["ai"],
  };
}

export function caller(user: User | null) {
  return appRouter.createCaller(buildCtx(user));
}
