import { SELF, env } from "cloudflare:test";
import { describe, it, expect } from "vitest";
import { TRPCError } from "@trpc/server";
import { caller, seedUser } from "../helpers";

const validJob = {
  title: "Senior Engineer",
  company: "Acme",
  jdText: "We need a senior engineer to build cool stuff.",
  url: "https://example.com/jobs/1",
};

describe("jobs CRUD — happy path", () => {
  it("create returns { jobId } and persists row", async () => {
    const { user } = await seedUser();
    const c = caller(user);

    const res = await c.jobs.create(validJob);
    expect(res.jobId).toEqual(expect.any(String));

    const got = await c.jobs.get({ jobId: res.jobId });
    expect(got.title).toBe(validJob.title);
    expect(got.company).toBe(validJob.company);
    expect(got.jdText).toBe(validJob.jdText);
    expect(got.url).toBe(validJob.url);
    expect(got.userId).toBe(user.id);
  });

  it("list returns own job and excludes other-user jobs", async () => {
    const { user: a } = await seedUser({ email: "a@test.local" });
    const { user: b } = await seedUser({ email: "b@test.local" });

    const ca = caller(a);
    const cb = caller(b);

    const { jobId: aJob } = await ca.jobs.create(validJob);
    await cb.jobs.create({ ...validJob, title: "B-only" });

    const aList = await ca.jobs.list({ limit: 20 });
    expect(aList.items.map((i) => i.id)).toEqual([aJob]);
    expect(aList.items[0]).not.toHaveProperty("jdText");
    expect(aList.items[0]).not.toHaveProperty("userId");
  });

  it("get returns row with empty artifact arrays", async () => {
    const { user } = await seedUser();
    const c = caller(user);
    const { jobId } = await c.jobs.create(validJob);
    const got = await c.jobs.get({ jobId });
    expect(got.tailoredResumes).toEqual([]);
    expect(got.coverLetters).toEqual([]);
    expect(got.qaSets).toEqual([]);
    expect(got.topicSets).toEqual([]);
  });

  it("delete removes the row", async () => {
    const { user } = await seedUser();
    const c = caller(user);
    const { jobId } = await c.jobs.create(validJob);

    await expect(c.jobs.delete({ jobId })).resolves.toEqual({ ok: true });
    await expect(c.jobs.get({ jobId })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });
});

describe("jobs — edge cases", () => {
  it("oversize jdText (UTF-8 bytes > MAX_JD_BYTES) → BAD_REQUEST OVERSIZE", async () => {
    const { user } = await seedUser();
    const c = caller(user);
    const big = "a".repeat(Number(env.MAX_JD_BYTES) + 1);
    await expect(
      c.jobs.create({ ...validJob, jdText: big }),
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  it("emoji-heavy JD with len ≤ cap but bytes > cap is rejected", async () => {
    const { user } = await seedUser();
    const c = caller(user);
    const cap = Number(env.MAX_JD_BYTES);
    const emoji = "🦴";
    const bytesPerEmoji = new TextEncoder().encode(emoji).byteLength;
    const count = Math.ceil(cap / bytesPerEmoji) + 1;
    const jd = emoji.repeat(count);
    expect(jd.length).toBeLessThanOrEqual(cap);
    await expect(
      c.jobs.create({ ...validJob, jdText: jd }),
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  it("javascript: URL rejected", async () => {
    const { user } = await seedUser();
    const c = caller(user);
    await expect(
      c.jobs.create({ ...validJob, url: "javascript:alert(1)" as string }),
    ).rejects.toBeInstanceOf(TRPCError);
  });

  it("get on other-user's jobId → NOT_FOUND (no leakage)", async () => {
    const { user: a } = await seedUser({ email: "a@test.local" });
    const { user: b } = await seedUser({ email: "b@test.local" });
    const { jobId } = await caller(a).jobs.create(validJob);
    await expect(caller(b).jobs.get({ jobId })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });

  it("delete on other-user's jobId → NOT_FOUND", async () => {
    const { user: a } = await seedUser({ email: "a@test.local" });
    const { user: b } = await seedUser({ email: "b@test.local" });
    const { jobId } = await caller(a).jobs.create(validJob);
    await expect(caller(b).jobs.delete({ jobId })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    const stillThere = await caller(a).jobs.get({ jobId });
    expect(stillThere.id).toBe(jobId);
  });

  it("attachArtifact returns NOT_IMPLEMENTED until tailored tables land", async () => {
    const { user } = await seedUser();
    const c = caller(user);
    const { jobId } = await c.jobs.create(validJob);
    await expect(
      c.jobs.attachArtifact({
        jobId,
        kind: "tailored_resume",
        artifactId: "art_1",
      }),
    ).rejects.toMatchObject({ code: "NOT_IMPLEMENTED" });
  });

  it("cursor pagination walks through all rows without dupes or skips", async () => {
    const { user } = await seedUser();
    const c = caller(user);
    const ids: string[] = [];
    for (let i = 0; i < 5; i++) {
      const { jobId } = await c.jobs.create({
        ...validJob,
        title: `Role ${i}`,
      });
      ids.push(jobId);
      await new Promise((r) => setTimeout(r, 2));
    }

    const seen: string[] = [];
    let cursor: string | undefined;
    let pages = 0;
    do {
      const page = await c.jobs.list({ limit: 2, cursor });
      seen.push(...page.items.map((i) => i.id));
      cursor = page.nextCursor ?? undefined;
      pages++;
      if (pages > 10) throw new Error("infinite pagination");
    } while (cursor);

    expect(seen.sort()).toEqual([...ids].sort());
    expect(new Set(seen).size).toBe(ids.length);
  });

  it("unauthenticated caller → UNAUTHORIZED", async () => {
    const c = caller(null);
    await expect(c.jobs.list({ limit: 20 })).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });

  it("HTTP path: unauthenticated GET /trpc/jobs.list → 401", async () => {
    const url =
      "https://test.local/trpc/jobs.list?input=" +
      encodeURIComponent(JSON.stringify({ limit: 20 }));
    const res = await SELF.fetch(url);
    expect(res.status).toBe(401);
  });
});
