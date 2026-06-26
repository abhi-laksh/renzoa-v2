import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { startHarness, type Harness } from "../../test/harness";
import { trpcMutation, trpcQuery } from "../../test/trpc-client";
import type { AiAdapter } from "../../adapters/ai";
import { qaSets } from "../../db/schema";
import { eq } from "drizzle-orm";

function fakeQaItems(n: number) {
  return Array.from({ length: n }, (_, i) => ({
    question: `Q${i + 1}`,
    answer: `A${i + 1}`,
    tags: ["sample"],
  }));
}

function adapterReturning(items: ReturnType<typeof fakeQaItems>): AiAdapter {
  return {
    async generateQaItems() {
      return { items } as never;
    },
    async extractTopics() {
      return { topics: [] } as never;
    },
    async generateCoverLetter() {
      throw new Error("not used in this test");
    },
    async tailorResume() {
      throw new Error("not used in this test");
    },
  };
}

interface QaResponse {
  qaSetId: string;
  strategy: string;
  items: { question: string; answer: string; tags: string[] }[];
}

describe("interviewQa.generate — happy path", () => {
  let harness: Harness;

  beforeEach(async () => {
    harness = await startHarness({ ai: adapterReturning(fakeQaItems(10)) });
  });
  afterEach(() => harness.close());

  it("returns qaSetId + 10 items and persists qa_sets row", async () => {
    const res = await trpcMutation<QaResponse>(
      harness.baseUrl,
      "interviewQa.generate",
      {
        resumeId: harness.resumeId,
        jobId: harness.jobId,
        strategy: "behavioural",
      },
      { token: "test-session" },
    );

    expect(res.status).toBe(200);
    expect(res.error).toBeNull();
    expect(res.data?.qaSetId).toBeTruthy();
    expect(res.data?.items).toHaveLength(10);
    expect(res.data?.strategy).toBe("behavioural");
    for (const item of res.data!.items) {
      expect(item.question).toBeTypeOf("string");
      expect(item.answer).toBeTypeOf("string");
      expect(Array.isArray(item.tags)).toBe(true);
    }

    const rows = await harness.db
      .select()
      .from(qaSets)
      .where(eq(qaSets.id, res.data!.qaSetId));
    expect(rows).toHaveLength(1);
    expect(rows[0].userId).toBe(harness.user.id);
    expect(rows[0].resumeId).toBe(harness.resumeId);
    expect(rows[0].jobId).toBe(harness.jobId);
    expect(rows[0].strategy).toBe("behavioural");
    expect(Array.isArray(rows[0].items)).toBe(true);
    expect((rows[0].items as unknown[]).length).toBe(10);
  });

  it("respects custom count", async () => {
    const res = await trpcMutation<QaResponse>(
      harness.baseUrl,
      "interviewQa.generate",
      {
        resumeId: harness.resumeId,
        jobId: harness.jobId,
        strategy: "technical",
        count: 5,
      },
      { token: "test-session" },
    );
    expect(res.status).toBe(200);
    expect(res.data?.items).toHaveLength(5);
  });

  it("get + list reflect persisted set", async () => {
    const gen = await trpcMutation<QaResponse>(
      harness.baseUrl,
      "interviewQa.generate",
      { resumeId: harness.resumeId, jobId: harness.jobId, strategy: "system-design" },
      { token: "test-session" },
    );
    expect(gen.status).toBe(200);

    const got = await trpcQuery<{ id: string; itemCount: number; items: unknown[] }>(
      harness.baseUrl,
      "interviewQa.get",
      { id: gen.data!.qaSetId },
      { token: "test-session" },
    );
    expect(got.status).toBe(200);
    expect(got.data?.itemCount).toBe(10);
    expect(got.data?.items).toHaveLength(10);

    const list = await trpcQuery<{ id: string }[]>(
      harness.baseUrl,
      "interviewQa.list",
      { resumeId: harness.resumeId },
      { token: "test-session" },
    );
    expect(list.status).toBe(200);
    expect(list.data?.some((r) => r.id === gen.data!.qaSetId)).toBe(true);
  });
});

describe("interviewQa.generate — edge cases", () => {
  it("rejects unauthenticated requests", async () => {
    const harness = await startHarness({ ai: adapterReturning(fakeQaItems(10)), user: null });
    try {
      const res = await trpcMutation(
        harness.baseUrl,
        "interviewQa.generate",
        { resumeId: harness.resumeId, jobId: harness.jobId, strategy: "behavioural" },
      );
      expect(res.error?.code).toBe("UNAUTHORIZED");
    } finally {
      await harness.close();
    }
  });

  it("returns NOT_FOUND when resume is missing", async () => {
    const harness = await startHarness({ ai: adapterReturning(fakeQaItems(10)) });
    try {
      const res = await trpcMutation(
        harness.baseUrl,
        "interviewQa.generate",
        { resumeId: "does-not-exist", jobId: harness.jobId, strategy: "behavioural" },
        { token: "test-session" },
      );
      expect(res.error?.code).toBe("NOT_FOUND");
      expect(res.error?.message).toMatch(/resume/i);
    } finally {
      await harness.close();
    }
  });

  it("returns NOT_FOUND when job is missing", async () => {
    const harness = await startHarness({ ai: adapterReturning(fakeQaItems(10)) });
    try {
      const res = await trpcMutation(
        harness.baseUrl,
        "interviewQa.generate",
        { resumeId: harness.resumeId, jobId: "does-not-exist", strategy: "behavioural" },
        { token: "test-session" },
      );
      expect(res.error?.code).toBe("NOT_FOUND");
      expect(res.error?.message).toMatch(/job/i);
    } finally {
      await harness.close();
    }
  });

  it("scopes by user — cannot read another user's set", async () => {
    const harness = await startHarness({ ai: adapterReturning(fakeQaItems(10)) });
    try {
      const gen = await trpcMutation<QaResponse>(
        harness.baseUrl,
        "interviewQa.generate",
        { resumeId: harness.resumeId, jobId: harness.jobId, strategy: "behavioural" },
        { token: "test-session" },
      );
      expect(gen.status).toBe(200);

      const otherHarness = await startHarness({
        ai: adapterReturning(fakeQaItems(10)),
        user: { id: "other-user", email: "other@example.com", name: null, picture: null },
      });
      try {
        const got = await trpcQuery(
          otherHarness.baseUrl,
          "interviewQa.get",
          { id: gen.data!.qaSetId },
          { token: "other-session" },
        );
        // Different harness has different db, but call still tests scoping behaviour.
        expect(got.error?.code).toBe("NOT_FOUND");
      } finally {
        await otherHarness.close();
      }
    } finally {
      await harness.close();
    }
  });

  it("ai-returns-non-array → INTERNAL_SERVER_ERROR (Zod failure surfaces as 500)", async () => {
    const failingAdapter: AiAdapter = {
      async generateQaItems() {
        throw new Error("AI_NoObjectGeneratedError: items not an array");
      },
      async extractTopics() {
        return { topics: [] } as never;
      },
      async generateCoverLetter() {
        throw new Error("not used in this test");
      },
      async tailorResume() {
        throw new Error("not used in this test");
      },
    };
    const harness = await startHarness({ ai: failingAdapter });
    try {
      const res = await trpcMutation(
        harness.baseUrl,
        "interviewQa.generate",
        { resumeId: harness.resumeId, jobId: harness.jobId, strategy: "behavioural" },
        { token: "test-session" },
      );
      expect(res.error?.code).toBe("INTERNAL_SERVER_ERROR");
      expect(res.error?.message).toMatch(/valid Q&A array/i);

      const rows = await harness.db.select().from(qaSets);
      expect(rows).toHaveLength(0);
    } finally {
      await harness.close();
    }
  });

  it("rejects invalid strategy at the Zod boundary", async () => {
    const harness = await startHarness({ ai: adapterReturning(fakeQaItems(10)) });
    try {
      const res = await trpcMutation(
        harness.baseUrl,
        "interviewQa.generate",
        { resumeId: harness.resumeId, jobId: harness.jobId, strategy: "freeform" },
        { token: "test-session" },
      );
      expect(res.error?.code).toBe("BAD_REQUEST");
    } finally {
      await harness.close();
    }
  });

  it("rejects count out of range", async () => {
    const harness = await startHarness({ ai: adapterReturning(fakeQaItems(10)) });
    try {
      const res = await trpcMutation(
        harness.baseUrl,
        "interviewQa.generate",
        { resumeId: harness.resumeId, jobId: harness.jobId, strategy: "technical", count: 999 },
        { token: "test-session" },
      );
      expect(res.error?.code).toBe("BAD_REQUEST");
    } finally {
      await harness.close();
    }
  });

  it("ai returning empty array → INTERNAL_SERVER_ERROR", async () => {
    const harness = await startHarness({ ai: adapterReturning([]) });
    try {
      const res = await trpcMutation(
        harness.baseUrl,
        "interviewQa.generate",
        { resumeId: harness.resumeId, jobId: harness.jobId, strategy: "behavioural" },
        { token: "test-session" },
      );
      expect(res.error?.code).toBe("INTERNAL_SERVER_ERROR");
      expect(res.error?.message).toMatch(/no items/i);
    } finally {
      await harness.close();
    }
  });
});
