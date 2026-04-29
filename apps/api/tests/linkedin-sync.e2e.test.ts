import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { resumes } from "../src/db/schema";
import { resumeJsonSchema } from "../src/features/resume/schema";
import { startTestServer, type TestServer } from "./helpers/server";
import { createSignedInUser } from "./helpers/auth";
import { trpcMutation } from "./helpers/trpc";
import { installApifyFetchMock, jsonResponse } from "./helpers/apify";
import {
  EMPTY_PROFILE_PAYLOAD,
  PRIVATE_PROFILE_PAYLOAD,
  SAMPLE_HARVEST_PAYLOAD,
  SAMPLE_LINKEDIN_URL,
} from "./helpers/fixtures";

let srv: TestServer;
let mock: ReturnType<typeof installApifyFetchMock>;
let token: string;
let userId: string;

beforeAll(async () => {
  srv = await startTestServer();
  const auth = await createSignedInUser(srv.db.db, srv.env.JWT_SECRET);
  userId = auth.userId;
  token = auth.token;
});

afterAll(async () => {
  await srv.close();
});

beforeEach(async () => {
  srv.kv.store.clear();
  await srv.db.db.delete(resumes);
});

afterEach(() => {
  if (mock) mock.restore();
});

async function expectedHash(url: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(url));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

describe("linkedin.sync — happy path (cache miss)", () => {
  it("calls Apify, caches payload, returns canonical Resume row", async () => {
    mock = installApifyFetchMock(() => jsonResponse([SAMPLE_HARVEST_PAYLOAD]));

    const res = await trpcMutation<{ resumeId: string; cached: boolean }>(
      srv,
      "linkedin.sync",
      { url: SAMPLE_LINKEDIN_URL },
      { token },
    );

    expect(res.error).toBeUndefined();
    expect(res.data?.resumeId).toBeTypeOf("string");
    expect(res.data?.cached).toBe(false);

    expect(mock.state.calls).toHaveLength(1);
    expect(mock.state.calls[0].url).toContain("api.apify.com");
    const headers = (mock.state.calls[0].init?.headers ?? {}) as Record<string, string>;
    expect(headers.authorization).toBe(`Bearer ${srv.env.APIFY_TOKEN}`);

    const hash = await expectedHash(SAMPLE_LINKEDIN_URL);
    expect(srv.kv.has(`linkedin:scrape:${hash}`)).toBe(true);

    const rows = await srv.db.db
      .select()
      .from(resumes)
      .where(eq(resumes.userId, userId));
    expect(rows).toHaveLength(1);
    expect(rows[0].source).toBe("linkedin");
    expect(rows[0].uploadId).toBe(`linkedin:${hash}`);

    const data = resumeJsonSchema.parse(JSON.parse(rows[0].data));
    expect(data.basics.name).toBe("Jane Doe");
    expect(data.work).toHaveLength(2);
    expect(data.education).toHaveLength(1);
    expect(data.skills).toEqual(expect.arrayContaining(["TypeScript", "Cloudflare"]));
    expect(data.parseStatus).toBe("complete");
  });
});

describe("linkedin.sync — cache hit", () => {
  it("returns from KV without calling Apify", async () => {
    const hash = await expectedHash(SAMPLE_LINKEDIN_URL);
    await srv.kv.put(`linkedin:scrape:${hash}`, SAMPLE_HARVEST_PAYLOAD, 86_400);

    mock = installApifyFetchMock(() => {
      throw new Error("Apify must not be called on cache hit");
    });

    const res = await trpcMutation<{ resumeId: string; cached: boolean }>(
      srv,
      "linkedin.sync",
      { url: SAMPLE_LINKEDIN_URL },
      { token },
    );

    expect(res.error).toBeUndefined();
    expect(res.data?.cached).toBe(true);
    expect(mock.state.calls).toHaveLength(0);
  });

  it("re-sync of same URL updates same row, not new", async () => {
    mock = installApifyFetchMock(() => jsonResponse([SAMPLE_HARVEST_PAYLOAD]));

    const first = await trpcMutation<{ resumeId: string }>(
      srv,
      "linkedin.sync",
      { url: SAMPLE_LINKEDIN_URL },
      { token },
    );
    const second = await trpcMutation<{ resumeId: string }>(
      srv,
      "linkedin.sync",
      { url: SAMPLE_LINKEDIN_URL },
      { token },
    );

    expect(first.data?.resumeId).toBe(second.data?.resumeId);

    const rows = await srv.db.db
      .select()
      .from(resumes)
      .where(eq(resumes.userId, userId));
    expect(rows).toHaveLength(1);
  });
});

describe("linkedin.sync — URL validation", () => {
  it("rejects non-profile URL with BAD_REQUEST", async () => {
    mock = installApifyFetchMock(() => {
      throw new Error("Apify must not be called for invalid URL");
    });

    const res = await trpcMutation(
      srv,
      "linkedin.sync",
      { url: "https://linkedin.com/company/foo" },
      { token },
    );

    expect(res.error).toBeDefined();
    expect(res.error?.code).toBe(400);
    expect(mock.state.calls).toHaveLength(0);
  });

  it("normalises trailing slash and case so cache key is stable", async () => {
    mock = installApifyFetchMock(() => jsonResponse([SAMPLE_HARVEST_PAYLOAD]));

    const a = await trpcMutation<{ resumeId: string }>(
      srv,
      "linkedin.sync",
      { url: "https://www.linkedin.com/in/Jane-Doe/" },
      { token },
    );
    const b = await trpcMutation<{ resumeId: string }>(
      srv,
      "linkedin.sync",
      { url: "https://www.linkedin.com/in/jane-doe" },
      { token },
    );

    expect(a.data?.resumeId).toBe(b.data?.resumeId);
    expect(mock.state.calls).toHaveLength(1);
  });
});

describe("linkedin.sync — auth", () => {
  it("rejects unauthenticated request", async () => {
    mock = installApifyFetchMock(() => jsonResponse([SAMPLE_HARVEST_PAYLOAD]));

    const res = await trpcMutation(srv, "linkedin.sync", { url: SAMPLE_LINKEDIN_URL });

    expect(res.error).toBeDefined();
    expect(res.error?.code).toBe(401);
    expect(mock.state.calls).toHaveLength(0);
  });
});

describe("linkedin.sync — Apify edge cases", () => {
  it("rate limit (429) → TOO_MANY_REQUESTS, no cache write, no resume row", async () => {
    mock = installApifyFetchMock(() => jsonResponse({ error: "limit" }, 429));

    const res = await trpcMutation(
      srv,
      "linkedin.sync",
      { url: SAMPLE_LINKEDIN_URL },
      { token },
    );

    expect(res.error?.code).toBe(429);
    expect(srv.kv.size()).toBe(0);
    const rows = await srv.db.db.select().from(resumes).where(eq(resumes.userId, userId));
    expect(rows).toHaveLength(0);
  });

  it("private profile → UNPROCESSABLE_CONTENT(422), no resume row", async () => {
    mock = installApifyFetchMock(() => jsonResponse([PRIVATE_PROFILE_PAYLOAD]));

    const res = await trpcMutation(
      srv,
      "linkedin.sync",
      { url: SAMPLE_LINKEDIN_URL },
      { token },
    );

    expect(res.error?.code).toBe(422);
    expect(res.error?.message).toMatch(/PRIVATE_PROFILE/);
    const rows = await srv.db.db.select().from(resumes).where(eq(resumes.userId, userId));
    expect(rows).toHaveLength(0);
  });

  it("empty dataset → UNPROCESSABLE_CONTENT(422), no cache, no resume row", async () => {
    mock = installApifyFetchMock(() => jsonResponse([]));

    const res = await trpcMutation(
      srv,
      "linkedin.sync",
      { url: SAMPLE_LINKEDIN_URL },
      { token },
    );

    expect(res.error?.code).toBe(422);
    expect(res.error?.message).toMatch(/EMPTY_PROFILE/);
    expect(srv.kv.size()).toBe(0);
  });

  it("missing core fields → EMPTY_PROFILE", async () => {
    mock = installApifyFetchMock(() => jsonResponse([EMPTY_PROFILE_PAYLOAD]));

    const res = await trpcMutation(
      srv,
      "linkedin.sync",
      { url: SAMPLE_LINKEDIN_URL },
      { token },
    );

    expect(res.error?.code).toBe(422);
    expect(res.error?.message).toMatch(/EMPTY_PROFILE/);
  });

  it("upstream 500 → INTERNAL_SERVER_ERROR", async () => {
    mock = installApifyFetchMock(() => jsonResponse({ msg: "boom" }, 500));

    const res = await trpcMutation(
      srv,
      "linkedin.sync",
      { url: SAMPLE_LINKEDIN_URL },
      { token },
    );

    expect(res.error?.code).toBe(500);
    expect(srv.kv.size()).toBe(0);
  });
});
