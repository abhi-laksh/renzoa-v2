import { afterEach, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { startHarness, type Harness } from "../../../test/harness";
import { trpcQuery } from "../../../test/trpc-client";

/**
 * Resumes read-API e2e tests — real better-sqlite3 in-memory DB, real Hono
 * server, real tRPC-over-HTTP. The harness seeds:
 *   - ids.resumeId       → owned by ids.userId   (harness.cookie)
 *   - ids.otherResumeId  → owned by ids.otherUserId (harness.otherCookie)
 *
 * This server has NO tRPC transformer: batched input is `{ "0": <input> }`
 * and the response node is `{ result: { data: <value> } }` (no `{json}`
 * wrapper). trpcQuery already encodes/decodes that shape.
 */

interface ResumeSummary {
  id: string;
  title: string | null;
  parseStatus: string | null;
  createdAt: number;
  updatedAt: number;
}

interface ListResult {
  items: ResumeSummary[];
  nextCursor: string | null;
}

interface GetResult {
  id: string;
  userId: string;
  uploadId: string | null;
  title: string | null;
  parseStatus: string | null;
  content: unknown;
  createdAt: number;
  updatedAt: number;
}

/** Extract the raw session token from a `name=token` cookie string. */
function tokenFromCookie(cookie: string): string {
  return cookie.split("=")[1];
}

/**
 * Cookie-based tRPC query. The trpc-client helper only supports Bearer, so we
 * issue a raw request with a Cookie header. Sends `{ "0": input }` (no `{json}`
 * wrapper) and reads `body[0].result.data` (no `.json`).
 */
async function trpcQueryWithCookie(
  baseUrl: string,
  procedure: string,
  input: unknown,
  cookie?: string | null,
) {
  const encoded = encodeURIComponent(JSON.stringify({ "0": input }));
  let req = request(baseUrl).get(`/trpc/${procedure}?batch=1&input=${encoded}`);
  if (cookie) req = req.set("Cookie", cookie);
  const res = await req.send();
  const node = Array.isArray(res.body) ? res.body[0] : res.body;
  return {
    status: res.status,
    data: node?.result?.data ?? null,
    error: node?.error ?? null,
  };
}

describe("resumes.list", () => {
  let harness: Harness;

  beforeEach(async () => {
    harness = await startHarness();
  });
  afterEach(() => harness.close());

  it("returns only the authenticated user's resumes (Bearer)", async () => {
    const res = await trpcQuery<ListResult>(
      harness.baseUrl,
      "resumes.list",
      {},
      { token: tokenFromCookie(harness.cookie) },
    );
    expect(res.status).toBe(200);
    expect(res.error).toBeNull();
    expect(res.data).not.toBeNull();
    const ids = res.data!.items.map((r) => r.id);
    expect(ids).toContain(harness.ids.resumeId);
    expect(ids).not.toContain(harness.ids.otherResumeId);
    expect(res.data!.items).toHaveLength(1);
  });

  it("returns only the authenticated user's resumes (Cookie)", async () => {
    const res = await trpcQueryWithCookie(
      harness.baseUrl,
      "resumes.list",
      {},
      harness.cookie,
    );
    expect(res.status).toBe(200);
    expect(res.error).toBeNull();
    const data = res.data as ListResult;
    expect(data.items.map((r) => r.id)).toEqual([harness.ids.resumeId]);
    expect(data.nextCursor).toBeNull();
  });

  it("scopes to the other user when their cookie is used", async () => {
    const res = await trpcQueryWithCookie(
      harness.baseUrl,
      "resumes.list",
      {},
      harness.otherCookie,
    );
    const data = res.data as ListResult;
    expect(data.items.map((r) => r.id)).toEqual([harness.ids.otherResumeId]);
  });

  it("requires authentication (UNAUTHORIZED without credentials)", async () => {
    const res = await trpcQuery<ListResult>(
      harness.baseUrl,
      "resumes.list",
      {},
    );
    expect(res.error?.code).toBe("UNAUTHORIZED");
    expect(res.data).toBeNull();
  });
});

describe("resumes.get", () => {
  let harness: Harness;

  beforeEach(async () => {
    harness = await startHarness();
  });
  afterEach(() => harness.close());

  it("returns the full owned resume with parsed json", async () => {
    const res = await trpcQuery<GetResult>(
      harness.baseUrl,
      "resumes.get",
      { resumeId: harness.ids.resumeId },
      { token: tokenFromCookie(harness.cookie) },
    );
    expect(res.status).toBe(200);
    expect(res.error).toBeNull();
    expect(res.data!.id).toBe(harness.ids.resumeId);
    expect(res.data!.userId).toBe(harness.ids.userId);
    // Seeded json: { skills: ["ts","node"], experience: [...] }
    const content = res.data!.content as { skills?: string[] };
    expect(content.skills).toEqual(["ts", "node"]);
  });

  it("returns NOT_FOUND for a resume owned by another user", async () => {
    const res = await trpcQuery<GetResult>(
      harness.baseUrl,
      "resumes.get",
      { resumeId: harness.ids.otherResumeId },
      { token: tokenFromCookie(harness.cookie) },
    );
    expect(res.error?.code).toBe("NOT_FOUND");
    expect(res.data).toBeNull();
  });

  it("returns NOT_FOUND for a non-existent resume id", async () => {
    const res = await trpcQuery<GetResult>(
      harness.baseUrl,
      "resumes.get",
      { resumeId: "does-not-exist" },
      { token: tokenFromCookie(harness.cookie) },
    );
    expect(res.error?.code).toBe("NOT_FOUND");
  });

  it("requires authentication (UNAUTHORIZED without credentials)", async () => {
    const res = await trpcQuery<GetResult>(
      harness.baseUrl,
      "resumes.get",
      { resumeId: harness.ids.resumeId },
    );
    expect(res.error?.code).toBe("UNAUTHORIZED");
    expect(res.data).toBeNull();
  });
});
