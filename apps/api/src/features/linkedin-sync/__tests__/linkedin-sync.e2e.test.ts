import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { eq } from "drizzle-orm";
import { startHarness, type Harness } from "../../../test/harness";
import { resumes } from "../../../db/schema";
import { resumeJsonSchema } from "../../resume/schema";

const SAMPLE_LINKEDIN_URL = "https://www.linkedin.com/in/jane-doe";

const SAMPLE_HARVEST_PAYLOAD = {
  firstName: "Jane",
  lastName: "Doe",
  fullName: "Jane Doe",
  headline: "Senior Engineer at ExampleCo",
  about: "Build platforms for humans.",
  email: "jane@example.com",
  location: "San Francisco, CA",
  profilePicture: "https://media.licdn.com/dms/image/jane.jpg",
  linkedinUrl: "https://www.linkedin.com/in/jane-doe",
  experience: [
    {
      companyName: "ExampleCo",
      position: "Senior Engineer",
      location: "Remote",
      startDate: "2022-01",
      endDate: null,
      description: "Lead platform team.",
    },
    {
      companyName: "OldCo",
      position: "Engineer",
      startDate: "2019",
      endDate: "2021",
      description: "Built things.",
    },
  ],
  education: [
    {
      schoolName: "State University",
      fieldOfStudy: "CS",
      degreeName: "BSc",
      startDate: "2015",
      endDate: "2019",
    },
  ],
  skills: ["TypeScript", "PostgreSQL", { name: "Cloudflare" }],
  certifications: [
    { name: "AWS SAA", issuer: "Amazon", issueDate: "2023" },
  ],
  languages: [
    { name: "English", proficiency: "Native" },
    { name: "Spanish", proficiency: "Conversational" },
  ],
  projects: [
    { title: "OSS Tool", description: "A thing", url: "https://example.com/oss" },
  ],
};

const PRIVATE_PROFILE_PAYLOAD = {
  isPrivate: true,
  fullName: "Hidden",
};

const EMPTY_PROFILE_PAYLOAD = {};

// ── helpers ────────────────────────────────────────────────────────────────

interface SyncRes {
  resumeId: string;
  cached: boolean;
}

interface ApifyCall {
  url: string;
  init?: RequestInit;
}

interface ApifyMock {
  calls: ApifyCall[];
  restore: () => void;
}

function installApifyFetchMock(
  handler: (req: Request) => Response | Promise<Response>,
): ApifyMock {
  const calls: ApifyCall[] = [];
  const original = globalThis.fetch;

  const spy = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.toString()
          : (input as Request).url;

    if (url.includes("api.apify.com")) {
      calls.push({ url, init });
      return handler(new Request(url, init));
    }
    return original(input as RequestInfo, init);
  });

  globalThis.fetch = spy as unknown as typeof fetch;

  return {
    calls,
    restore: () => {
      globalThis.fetch = original;
    },
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

async function expectedHash(url: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(url));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function trpcSync(
  h: Harness,
  input: { url: string },
  cookie: string | null,
): Promise<{
  status: number;
  data: SyncRes | null;
  error: { code?: string; httpStatus: number; message: string } | null;
}> {
  let req = request(h.baseUrl)
    .post("/trpc/linkedin.sync")
    .set("Content-Type", "application/json");
  if (cookie) req = req.set("Cookie", cookie);
  // Server has NO tRPC transformer → input is the raw value (no `{json}` wrap).
  const res = await req.send(input);

  const node = res.body as {
    result?: { data: { json: SyncRes } | SyncRes };
    error?: { data?: { code?: string; httpStatus?: number }; message?: string };
  };

  if (node.error) {
    return {
      status: res.status,
      data: null,
      error: {
        code: node.error.data?.code,
        httpStatus: node.error.data?.httpStatus ?? res.status,
        message: node.error.message ?? "",
      },
    };
  }
  const d = node.result!.data as { json?: SyncRes } | SyncRes;
  const data =
    d && typeof d === "object" && "json" in d
      ? (d as { json: SyncRes }).json
      : (d as SyncRes);
  return { status: res.status, data, error: null };
}

// ── tests ──────────────────────────────────────────────────────────────────

describe("linkedin.sync — happy path (cache miss)", () => {
  let h: Harness;
  let mock: ApifyMock;

  beforeEach(async () => {
    h = await startHarness();
  });

  afterEach(async () => {
    mock?.restore();
    await h.close();
  });

  it("calls Apify, caches payload, returns canonical Resume row", async () => {
    mock = installApifyFetchMock(() => jsonResponse([SAMPLE_HARVEST_PAYLOAD]));

    const res = await trpcSync(h, { url: SAMPLE_LINKEDIN_URL }, h.cookie);

    expect(res.error).toBeNull();
    expect(res.data?.resumeId).toBeTypeOf("string");
    expect(res.data?.cached).toBe(false);

    expect(mock.calls).toHaveLength(1);
    expect(mock.calls[0].url).toContain("api.apify.com");
    const headers = (mock.calls[0].init?.headers ?? {}) as Record<string, string>;
    expect(headers.authorization).toBe("Bearer test-apify-token");

    const hash = await expectedHash(SAMPLE_LINKEDIN_URL);
    const rows = await h.db
      .select()
      .from(resumes)
      .where(eq(resumes.userId, h.ids.userId));
    // harness seeds one resume for userId already; sync adds another.
    const syncedRow = rows.find(
      (r) => r.uploadId === `linkedin:${h.ids.userId}:${hash}`,
    );
    expect(syncedRow).toBeDefined();

    const data = resumeJsonSchema.parse(JSON.parse(syncedRow!.json));
    expect(data.basics.name).toBe("Jane Doe");
    expect(data.work).toHaveLength(2);
    expect(data.education).toHaveLength(1);
    expect(data.skills).toEqual(expect.arrayContaining(["TypeScript", "Cloudflare"]));
    expect(data.parseStatus).toBe("complete");
  });
});

describe("linkedin.sync — cache hit", () => {
  let h: Harness;
  let mock: ApifyMock;

  beforeEach(async () => {
    h = await startHarness();
  });

  afterEach(async () => {
    mock?.restore();
    await h.close();
  });

  it("re-sync of same URL updates same row, not new", async () => {
    mock = installApifyFetchMock(() => jsonResponse([SAMPLE_HARVEST_PAYLOAD]));

    const first = await trpcSync(h, { url: SAMPLE_LINKEDIN_URL }, h.cookie);
    const second = await trpcSync(h, { url: SAMPLE_LINKEDIN_URL }, h.cookie);

    expect(first.data?.resumeId).toBe(second.data?.resumeId);
    // Second call hits KV cache → only 1 Apify call.
    expect(mock.calls).toHaveLength(1);
    expect(second.data?.cached).toBe(true);

    const hash = await expectedHash(SAMPLE_LINKEDIN_URL);
    const rows = await h.db
      .select()
      .from(resumes)
      .where(eq(resumes.userId, h.ids.userId));
    const synced = rows.filter(
      (r) => r.uploadId === `linkedin:${h.ids.userId}:${hash}`,
    );
    expect(synced).toHaveLength(1);
  });
});

describe("linkedin.sync — URL validation", () => {
  let h: Harness;
  let mock: ApifyMock;

  beforeEach(async () => {
    h = await startHarness();
  });

  afterEach(async () => {
    mock?.restore();
    await h.close();
  });

  it("rejects non-profile URL with BAD_REQUEST", async () => {
    mock = installApifyFetchMock(() => {
      throw new Error("Apify must not be called for invalid URL");
    });

    const res = await trpcSync(
      h,
      { url: "https://linkedin.com/company/foo" },
      h.cookie,
    );

    expect(res.error).not.toBeNull();
    expect(res.error?.httpStatus).toBe(400);
    expect(res.error?.code).toBe("BAD_REQUEST");
    expect(mock.calls).toHaveLength(0);
  });

  it("normalises trailing slash and case so cache key is stable", async () => {
    mock = installApifyFetchMock(() => jsonResponse([SAMPLE_HARVEST_PAYLOAD]));

    const a = await trpcSync(
      h,
      { url: "https://www.linkedin.com/in/Jane-Doe/" },
      h.cookie,
    );
    const b = await trpcSync(
      h,
      { url: "https://www.linkedin.com/in/jane-doe" },
      h.cookie,
    );

    expect(a.data?.resumeId).toBe(b.data?.resumeId);
    expect(mock.calls).toHaveLength(1);
  });
});

describe("linkedin.sync — auth", () => {
  let h: Harness;
  let mock: ApifyMock;

  beforeEach(async () => {
    h = await startHarness();
  });

  afterEach(async () => {
    mock?.restore();
    await h.close();
  });

  it("rejects unauthenticated request", async () => {
    mock = installApifyFetchMock(() => jsonResponse([SAMPLE_HARVEST_PAYLOAD]));

    const res = await trpcSync(h, { url: SAMPLE_LINKEDIN_URL }, null);

    expect(res.error).not.toBeNull();
    expect(res.error?.httpStatus).toBe(401);
    expect(res.error?.code).toBe("UNAUTHORIZED");
    expect(mock.calls).toHaveLength(0);
  });
});

describe("linkedin.sync — cross-user scoping", () => {
  let h: Harness;
  let mock: ApifyMock;

  beforeEach(async () => {
    h = await startHarness();
  });

  afterEach(async () => {
    mock?.restore();
    await h.close();
  });

  it("same URL synced by two users yields per-user rows under per-user uploadId", async () => {
    mock = installApifyFetchMock(() => jsonResponse([SAMPLE_HARVEST_PAYLOAD]));

    const first = await trpcSync(h, { url: SAMPLE_LINKEDIN_URL }, h.cookie);
    const second = await trpcSync(h, { url: SAMPLE_LINKEDIN_URL }, h.otherCookie);

    expect(first.error).toBeNull();
    expect(second.error).toBeNull();
    expect(first.data?.resumeId).not.toBe(second.data?.resumeId);

    const hash = await expectedHash(SAMPLE_LINKEDIN_URL);

    const mineRows = await h.db
      .select()
      .from(resumes)
      .where(eq(resumes.userId, h.ids.userId));
    const otherRows = await h.db
      .select()
      .from(resumes)
      .where(eq(resumes.userId, h.ids.otherUserId));

    expect(
      mineRows.find((r) => r.uploadId === `linkedin:${h.ids.userId}:${hash}`),
    ).toBeDefined();
    expect(
      otherRows.find(
        (r) => r.uploadId === `linkedin:${h.ids.otherUserId}:${hash}`,
      ),
    ).toBeDefined();
  });
});

describe("linkedin.sync — Apify edge cases", () => {
  let h: Harness;
  let mock: ApifyMock;

  beforeEach(async () => {
    h = await startHarness();
  });

  afterEach(async () => {
    mock?.restore();
    await h.close();
  });

  it("rate limit (429) → TOO_MANY_REQUESTS, no resume row", async () => {
    mock = installApifyFetchMock(() => jsonResponse({ error: "limit" }, 429));

    const res = await trpcSync(h, { url: SAMPLE_LINKEDIN_URL }, h.cookie);

    expect(res.error?.httpStatus).toBe(429);
    expect(res.error?.code).toBe("TOO_MANY_REQUESTS");

    const hash = await expectedHash(SAMPLE_LINKEDIN_URL);
    const rows = await h.db
      .select()
      .from(resumes)
      .where(eq(resumes.userId, h.ids.userId));
    expect(
      rows.find((r) => r.uploadId === `linkedin:${h.ids.userId}:${hash}`),
    ).toBeUndefined();
  });

  it("private profile → UNPROCESSABLE_CONTENT(422), no resume row", async () => {
    mock = installApifyFetchMock(() => jsonResponse([PRIVATE_PROFILE_PAYLOAD]));

    const res = await trpcSync(h, { url: SAMPLE_LINKEDIN_URL }, h.cookie);

    expect(res.error?.httpStatus).toBe(422);
    expect(res.error?.code).toBe("UNPROCESSABLE_CONTENT");
    expect(res.error?.message).toMatch(/PRIVATE_PROFILE/);

    const hash = await expectedHash(SAMPLE_LINKEDIN_URL);
    const rows = await h.db
      .select()
      .from(resumes)
      .where(eq(resumes.userId, h.ids.userId));
    expect(
      rows.find((r) => r.uploadId === `linkedin:${h.ids.userId}:${hash}`),
    ).toBeUndefined();
  });

  it("empty dataset → UNPROCESSABLE_CONTENT(422)", async () => {
    mock = installApifyFetchMock(() => jsonResponse([]));

    const res = await trpcSync(h, { url: SAMPLE_LINKEDIN_URL }, h.cookie);

    expect(res.error?.httpStatus).toBe(422);
    expect(res.error?.code).toBe("UNPROCESSABLE_CONTENT");
    expect(res.error?.message).toMatch(/EMPTY_PROFILE/);
  });

  it("missing core fields → EMPTY_PROFILE", async () => {
    mock = installApifyFetchMock(() => jsonResponse([EMPTY_PROFILE_PAYLOAD]));

    const res = await trpcSync(h, { url: SAMPLE_LINKEDIN_URL }, h.cookie);

    expect(res.error?.httpStatus).toBe(422);
    expect(res.error?.code).toBe("UNPROCESSABLE_CONTENT");
    expect(res.error?.message).toMatch(/EMPTY_PROFILE/);
  });

  it("upstream 500 → INTERNAL_SERVER_ERROR", async () => {
    mock = installApifyFetchMock(() => jsonResponse({ msg: "boom" }, 500));

    const res = await trpcSync(h, { url: SAMPLE_LINKEDIN_URL }, h.cookie);

    expect(res.error?.httpStatus).toBe(500);
    expect(res.error?.code).toBe("INTERNAL_SERVER_ERROR");
  });
});
