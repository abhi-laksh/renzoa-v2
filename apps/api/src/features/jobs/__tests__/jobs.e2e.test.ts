import { afterEach, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { eq } from "drizzle-orm";
import { startHarness, type Harness } from "../../../test/harness";
import { jobs } from "../../../db/schema";
import { DEFAULT_MAX_JD_BYTES } from "../schema";

const validJob = {
  title: "Senior Engineer",
  company: "Acme",
  jdText: "We need a senior engineer to build cool stuff.",
  url: "https://example.com/jobs/1",
};

interface CreateRes {
  jobId: string;
}

interface ListItem {
  id: string;
  title: string;
  company: string;
  url: string | null;
  createdAt: number;
}

interface ListRes {
  items: ListItem[];
  nextCursor: string | null;
}

interface GetRes {
  id: string;
  userId: string;
  title: string;
  company: string;
  jdText: string;
  url: string | null;
  createdAt: number;
  tailoredResumes: unknown[];
  coverLetters: unknown[];
  qaSets: unknown[];
  topicSets: unknown[];
}

function agent(h: Harness) {
  return request(h.baseUrl);
}

async function call(
  h: Harness,
  procedure: string,
  input: unknown,
  cookie: string | null,
  method: "POST" | "GET" = "POST",
) {
  // Server has NO tRPC transformer → input is the raw value (no `{json}` wrap).
  const url = `/trpc/${procedure}`;
  if (method === "GET") {
    const qs =
      input === undefined
        ? ""
        : `?input=${encodeURIComponent(JSON.stringify(input))}`;
    let req = agent(h).get(url + qs);
    if (cookie) req = req.set("Cookie", cookie);
    return req;
  }
  let req = agent(h).post(url).send(input as object);
  if (cookie) req = req.set("Cookie", cookie);
  return req;
}

function unwrap<T>(body: unknown): T {
  const node = body as {
    result?: { data: { json: T } | T };
    error?: { data?: { code?: string }; message?: string };
  };
  if (node.error) {
    const code = node.error.data?.code ?? "UNKNOWN";
    const err = new Error(node.error.message ?? code) as Error & { code: string };
    err.code = code;
    throw err;
  }
  const d = node.result!.data as { json?: T };
  return (d && typeof d === "object" && "json" in d ? d.json : (d as unknown as T)) as T;
}

describe("jobs CRUD — happy path", () => {
  let h: Harness;

  beforeEach(async () => {
    h = await startHarness();
  });
  afterEach(() => h.close());

  it("create returns { jobId } and persists row", async () => {
    const res = await call(h, "jobs.create", validJob, h.cookie);
    expect(res.status).toBe(200);
    const data = unwrap<CreateRes>(res.body);
    expect(data.jobId).toEqual(expect.any(String));

    const getRes = await call(h, "jobs.get", { jobId: data.jobId }, h.cookie, "GET");
    expect(getRes.status).toBe(200);
    const got = unwrap<GetRes>(getRes.body);
    expect(got.title).toBe(validJob.title);
    expect(got.company).toBe(validJob.company);
    expect(got.jdText).toBe(validJob.jdText);
    expect(got.url).toBe(validJob.url);
    expect(got.userId).toBe(h.ids.userId);
  });

  it("list returns own jobs and excludes other-user jobs", async () => {
    const createA = await call(h, "jobs.create", validJob, h.cookie);
    const { jobId: aJob } = unwrap<CreateRes>(createA.body);

    const createB = await call(
      h,
      "jobs.create",
      { ...validJob, title: "B-only" },
      h.otherCookie,
    );
    expect(createB.status).toBe(200);

    const listRes = await call(h, "jobs.list", { limit: 20 }, h.cookie, "GET");
    expect(listRes.status).toBe(200);
    const aList = unwrap<ListRes>(listRes.body);
    const ids = aList.items.map((i) => i.id);
    // harness seeds one job for userId (h.jobId); plus aJob
    expect(ids).toContain(aJob);
    expect(ids).toContain(h.jobId);
    expect(ids.length).toBe(2);
    // list shape: summary excludes jdText, userId
    for (const item of aList.items) {
      expect(item).not.toHaveProperty("jdText");
      expect(item).not.toHaveProperty("userId");
    }
  });

  it("get returns row with empty artifact arrays", async () => {
    const createRes = await call(h, "jobs.create", validJob, h.cookie);
    const { jobId } = unwrap<CreateRes>(createRes.body);
    const res = await call(h, "jobs.get", { jobId }, h.cookie, "GET");
    expect(res.status).toBe(200);
    const got = unwrap<GetRes>(res.body);
    expect(got.tailoredResumes).toEqual([]);
    expect(got.coverLetters).toEqual([]);
    expect(got.qaSets).toEqual([]);
    expect(got.topicSets).toEqual([]);
  });

  it("delete removes the row", async () => {
    const createRes = await call(h, "jobs.create", validJob, h.cookie);
    const { jobId } = unwrap<CreateRes>(createRes.body);

    const delRes = await call(h, "jobs.delete", { jobId }, h.cookie);
    expect(delRes.status).toBe(200);
    expect(unwrap<{ ok: true }>(delRes.body)).toEqual({ ok: true });

    // Verify DB row gone.
    const rows = await h.db.select().from(jobs).where(eq(jobs.id, jobId));
    expect(rows).toHaveLength(0);

    // Subsequent get → 404 NOT_FOUND.
    const getRes = await call(h, "jobs.get", { jobId }, h.cookie, "GET");
    expect(getRes.status).toBe(404);
    expect(getRes.body.error.data.code).toBe("NOT_FOUND");
  });
});

describe("jobs — edge cases", () => {
  let h: Harness;

  beforeEach(async () => {
    h = await startHarness();
  });
  afterEach(() => h.close());

  it("oversize jdText (UTF-8 bytes > MAX_JD_BYTES) → BAD_REQUEST", async () => {
    const big = "a".repeat(DEFAULT_MAX_JD_BYTES + 1);
    const res = await call(h, "jobs.create", { ...validJob, jdText: big }, h.cookie);
    expect(res.status).toBe(400);
    expect(res.body.error.data.code).toBe("BAD_REQUEST");
  });

  it("emoji-heavy JD with len ≤ cap but bytes > cap is rejected", async () => {
    const cap = DEFAULT_MAX_JD_BYTES;
    const emoji = "🦴";
    const bytesPerEmoji = new TextEncoder().encode(emoji).byteLength;
    const count = Math.ceil(cap / bytesPerEmoji) + 1;
    const jd = emoji.repeat(count);
    expect(jd.length).toBeLessThanOrEqual(cap);
    const res = await call(h, "jobs.create", { ...validJob, jdText: jd }, h.cookie);
    expect(res.status).toBe(400);
    expect(res.body.error.data.code).toBe("BAD_REQUEST");
  });

  it("javascript: URL rejected (BAD_REQUEST)", async () => {
    const res = await call(
      h,
      "jobs.create",
      { ...validJob, url: "javascript:alert(1)" },
      h.cookie,
    );
    expect(res.status).toBe(400);
    expect(res.body.error.data.code).toBe("BAD_REQUEST");
  });

  it("missing required field (title) → BAD_REQUEST", async () => {
    const { title: _omit, ...rest } = validJob;
    const res = await call(h, "jobs.create", rest, h.cookie);
    expect(res.status).toBe(400);
    expect(res.body.error.data.code).toBe("BAD_REQUEST");
  });

  it("get on other-user's jobId → NOT_FOUND (no leakage)", async () => {
    const createRes = await call(h, "jobs.create", validJob, h.cookie);
    const { jobId } = unwrap<CreateRes>(createRes.body);
    const res = await call(h, "jobs.get", { jobId }, h.otherCookie, "GET");
    expect(res.status).toBe(404);
    expect(res.body.error.data.code).toBe("NOT_FOUND");
  });

  it("delete on other-user's jobId → NOT_FOUND, original survives", async () => {
    const createRes = await call(h, "jobs.create", validJob, h.cookie);
    const { jobId } = unwrap<CreateRes>(createRes.body);

    const delRes = await call(h, "jobs.delete", { jobId }, h.otherCookie);
    expect(delRes.status).toBe(404);
    expect(delRes.body.error.data.code).toBe("NOT_FOUND");

    const stillThere = await call(h, "jobs.get", { jobId }, h.cookie, "GET");
    expect(stillThere.status).toBe(200);
    expect(unwrap<GetRes>(stillThere.body).id).toBe(jobId);
  });

  it("attachArtifact links an owned artifact and jobs.get reflects it (idempotent)", async () => {
    const { jobId } = unwrap<CreateRes>((await call(h, "jobs.create", validJob, h.cookie)).body);
    // h.ids.resumeId is a resume owned by the harness user.
    const input = { jobId, kind: "tailored_resume", artifactId: h.ids.resumeId };

    const res = await call(h, "jobs.attachArtifact", input, h.cookie);
    expect(res.status).toBe(200);
    expect(unwrap<{ ok: true }>(res.body).ok).toBe(true);

    // Idempotent: attaching again is a no-op, not a duplicate/error.
    const again = await call(h, "jobs.attachArtifact", input, h.cookie);
    expect(again.status).toBe(200);

    const got = unwrap<{ tailoredResumes: { id: string }[] }>(
      (await call(h, "jobs.get", { jobId }, h.cookie, "GET")).body,
    );
    expect(got.tailoredResumes.map((a) => a.id)).toEqual([h.ids.resumeId]);
  });

  it("attachArtifact → NOT_FOUND when the artifact is not owned by the user", async () => {
    const { jobId } = unwrap<CreateRes>((await call(h, "jobs.create", validJob, h.cookie)).body);
    const res = await call(
      h,
      "jobs.attachArtifact",
      { jobId, kind: "tailored_resume", artifactId: h.ids.otherResumeId },
      h.cookie,
    );
    expect(res.body.error.data.code).toBe("NOT_FOUND");
  });

  it("attachArtifact → NOT_FOUND when the job is not owned by the user", async () => {
    const res = await call(
      h,
      "jobs.attachArtifact",
      { jobId: h.jobId, kind: "tailored_resume", artifactId: h.ids.otherResumeId },
      h.otherCookie,
    );
    expect(res.body.error.data.code).toBe("NOT_FOUND");
  });

  it("cursor pagination walks through all rows without dupes or skips", async () => {
    // Delete the harness-seeded job so we control the full set.
    const delSeed = await call(h, "jobs.delete", { jobId: h.jobId }, h.cookie);
    expect(delSeed.status).toBe(200);

    const ids: string[] = [];
    for (let i = 0; i < 5; i++) {
      const r = await call(h, "jobs.create", { ...validJob, title: `Role ${i}` }, h.cookie);
      ids.push(unwrap<CreateRes>(r.body).jobId);
      await new Promise((r) => setTimeout(r, 2));
    }

    const seen: string[] = [];
    let cursor: string | undefined;
    let pages = 0;
    do {
      const input: { limit: number; cursor?: string } = { limit: 2 };
      if (cursor) input.cursor = cursor;
      const pageRes = await call(h, "jobs.list", input, h.cookie, "GET");
      const page = unwrap<ListRes>(pageRes.body);
      seen.push(...page.items.map((i) => i.id));
      cursor = page.nextCursor ?? undefined;
      pages++;
      if (pages > 10) throw new Error("infinite pagination");
    } while (cursor);

    expect(seen.sort()).toEqual([...ids].sort());
    expect(new Set(seen).size).toBe(ids.length);
  });

  it("unauthenticated jobs.list → 401 UNAUTHORIZED", async () => {
    const res = await call(h, "jobs.list", { limit: 20 }, null, "GET");
    expect(res.status).toBe(401);
    expect(res.body.error.data.code).toBe("UNAUTHORIZED");
  });

  it("unauthenticated jobs.create → 401 UNAUTHORIZED", async () => {
    const res = await call(h, "jobs.create", validJob, null);
    expect(res.status).toBe(401);
    expect(res.body.error.data.code).toBe("UNAUTHORIZED");
  });
});
