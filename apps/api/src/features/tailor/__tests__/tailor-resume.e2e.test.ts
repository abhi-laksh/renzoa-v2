import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { startHarness, type Harness } from "../../../test/harness";
import type { AiAdapter } from "../../../adapters/ai";
import { resumeJsonSchema } from "../../resume/schema";

let h: Harness;
let aiCalls: { prompt: string }[] = [];

// A tailored Resume that conforms to the canonical Resume schema once defaults
// are applied. The fake AI returns this regardless of prompt/strategy so the
// test can assert strategy selection + schema validation deterministically.
const tailoredResumeFixture = {
  basics: { name: "Jane Tailored", headline: "Senior TypeScript Engineer" },
  work: [
    {
      company: "Acme",
      title: "Senior Engineer",
      description: "Built cool stuff with TypeScript and Node.",
    },
  ],
  skills: ["typescript", "node"],
};

function recordingAi(resume: unknown = tailoredResumeFixture): AiAdapter {
  return {
    async tailorResume(_schema, { prompt }) {
      aiCalls.push({ prompt });
      return resume;
    },
  } as unknown as AiAdapter;
}

beforeAll(async () => {
  h = await startHarness();
});

afterAll(async () => {
  await h.close();
});

function agent() {
  return request(h.baseUrl);
}

async function call(procedure: string, input: unknown, cookie: string | null) {
  // Server has NO tRPC transformer → input is the raw value (no `{json}` wrap),
  // and the success payload is read from body.result.data (no `.json`).
  let req = agent().post(`/trpc/${procedure}`).send(input as object);
  if (cookie) req = req.set("Cookie", cookie);
  return req;
}

describe("tailor.resume e2e", () => {
  beforeEach(() => {
    aiCalls = [];
    h.setAi(recordingAi());
  });

  it("happy path: returns tailored resume validated by canonical schema, AI called once with framed prompt", async () => {
    const res = await call(
      "tailor.resume",
      { resumeId: h.ids.resumeId, jobId: h.ids.jobId, strategy: "ats-keyword" },
      h.cookie,
    );
    expect(res.status).toBe(200);

    const data = res.body.result.data;
    expect(data.strategy).toBe("ats-keyword");

    // Output conforms to the canonical Resume schema.
    expect(resumeJsonSchema.safeParse(data.resume).success).toBe(true);
    expect(data.resume.basics.name).toBe("Jane Tailored");
    expect(data.resume.skills).toContain("typescript");

    // AI invoked exactly once with a framed, delimited prompt carrying the JD.
    expect(aiCalls).toHaveLength(1);
    expect(aiCalls[0].prompt).toMatch(/RESUME_[a-f0-9]+/);
    expect(aiCalls[0].prompt).toMatch(/JD_[a-f0-9]+/);
    expect(aiCalls[0].prompt).toContain("Senior Engineer");
  });

  it("default strategy is ats-keyword when omitted", async () => {
    const res = await call(
      "tailor.resume",
      { resumeId: h.ids.resumeId, jobId: h.ids.jobId },
      h.cookie,
    );
    expect(res.status).toBe(200);
    expect(res.body.result.data.strategy).toBe("ats-keyword");
  });

  it("strategy selection: each strategy is reflected in the response", async () => {
    for (const strategy of ["ats-keyword", "narrative", "concise"] as const) {
      const res = await call(
        "tailor.resume",
        { resumeId: h.ids.resumeId, jobId: h.ids.jobId, strategy },
        h.cookie,
      );
      expect(res.status).toBe(200);
      expect(res.body.result.data.strategy).toBe(strategy);
    }
  });

  it("unknown strategy → BAD_REQUEST (Zod)", async () => {
    const res = await call(
      "tailor.resume",
      { resumeId: h.ids.resumeId, jobId: h.ids.jobId, strategy: "wizardry" },
      h.cookie,
    );
    expect(res.status).toBe(400);
    expect(res.body.error.data.code).toBe("BAD_REQUEST");
  });

  it("unauthenticated → UNAUTHORIZED", async () => {
    const res = await call(
      "tailor.resume",
      { resumeId: h.ids.resumeId, jobId: h.ids.jobId, strategy: "ats-keyword" },
      null,
    );
    expect(res.status).toBe(401);
    expect(res.body.error.data.code).toBe("UNAUTHORIZED");
  });

  it("missing resume → NOT_FOUND", async () => {
    const res = await call(
      "tailor.resume",
      { resumeId: "does-not-exist", jobId: h.ids.jobId, strategy: "ats-keyword" },
      h.cookie,
    );
    expect(res.status).toBe(404);
    expect(res.body.error.data.code).toBe("NOT_FOUND");
  });

  it("cross-user resumeId → NOT_FOUND (auth scoping, never FORBIDDEN)", async () => {
    const res = await call(
      "tailor.resume",
      { resumeId: h.ids.otherResumeId, jobId: h.ids.jobId, strategy: "ats-keyword" },
      h.cookie,
    );
    expect(res.status).toBe(404);
    expect(res.body.error.data.code).toBe("NOT_FOUND");
  });

  it("missing job → NOT_FOUND", async () => {
    const res = await call(
      "tailor.resume",
      { resumeId: h.ids.resumeId, jobId: "no-such-job", strategy: "ats-keyword" },
      h.cookie,
    );
    expect(res.status).toBe(404);
    expect(res.body.error.data.code).toBe("NOT_FOUND");
  });

  it("AI output failing canonical schema → INTERNAL_SERVER_ERROR", async () => {
    // Missing required basics.name → canonical schema rejects it.
    h.setAi(recordingAi({ work: [], skills: [] }));
    const res = await call(
      "tailor.resume",
      { resumeId: h.ids.resumeId, jobId: h.ids.jobId, strategy: "ats-keyword" },
      h.cookie,
    );
    expect(res.status).toBe(500);
    expect(res.body.error.data.code).toBe("INTERNAL_SERVER_ERROR");
  });
});
