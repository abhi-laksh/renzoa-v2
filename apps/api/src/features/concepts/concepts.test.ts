import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { startHarness, type Harness } from "../../test/harness";
import { trpcMutation, trpcQuery } from "../../test/trpc-client";
import type { AiAdapter } from "../../adapters/ai";
import { topicSets } from "../../db/schema";

function adapterReturning(topics: string[]): AiAdapter {
  return {
    async generateQaItems() {
      return { items: [] } as never;
    },
    async extractTopics() {
      return { topics } as never;
    },
    async generateCoverLetter() {
      throw new Error("not used in this test");
    },
    async tailorResume() {
      throw new Error("not used in this test");
    },
  };
}

interface TopicsResponse {
  topicSetId: string;
  topics: string[];
}

describe("concepts.extract — happy path", () => {
  let harness: Harness;

  beforeEach(async () => {
    harness = await startHarness({
      ai: adapterReturning([
        "TypeScript",
        "typescript",
        "  TypeScript  ",
        "React Hooks",
        "Event Sourcing",
        "react hooks",
      ]),
    });
  });
  afterEach(() => harness.close());

  it("returns deduped topics and persists topic_sets row", async () => {
    const res = await trpcMutation<TopicsResponse>(
      harness.baseUrl,
      "concepts.extract",
      { resumeId: harness.resumeId, jobId: harness.jobId },
      { token: "test-session" },
    );
    expect(res.status).toBe(200);
    expect(res.error).toBeNull();
    expect(res.data?.topics).toEqual(["TypeScript", "React Hooks", "Event Sourcing"]);

    const rows = await harness.db
      .select()
      .from(topicSets)
      .where(eq(topicSets.id, res.data!.topicSetId));
    expect(rows).toHaveLength(1);
    expect(rows[0].userId).toBe(harness.user.id);
    expect(rows[0].strategy).toBe("taxonomy-grounded");
    expect(rows[0].topics).toEqual(["TypeScript", "React Hooks", "Event Sourcing"]);
  });

  it("respects custom cap", async () => {
    const big = Array.from({ length: 50 }, (_, i) => `topic-${i}`);
    const cappedHarness = await startHarness({ ai: adapterReturning(big) });
    try {
      const res = await trpcMutation<TopicsResponse>(
        cappedHarness.baseUrl,
        "concepts.extract",
        { resumeId: cappedHarness.resumeId, jobId: cappedHarness.jobId, cap: 5 },
        { token: "test-session" },
      );
      expect(res.status).toBe(200);
      expect(res.data?.topics).toHaveLength(5);
    } finally {
      await cappedHarness.close();
    }
  });

  it("list returns persisted set summaries", async () => {
    const gen = await trpcMutation<TopicsResponse>(
      harness.baseUrl,
      "concepts.extract",
      { resumeId: harness.resumeId, jobId: harness.jobId },
      { token: "test-session" },
    );
    expect(gen.status).toBe(200);

    const list = await trpcQuery<{ id: string; topicCount: number }[]>(
      harness.baseUrl,
      "concepts.list",
      { jobId: harness.jobId },
      { token: "test-session" },
    );
    expect(list.status).toBe(200);
    const found = list.data?.find((r) => r.id === gen.data!.topicSetId);
    expect(found).toBeDefined();
    expect(found?.topicCount).toBe(3);
  });
});

describe("concepts.extract — edge cases", () => {
  it("rejects unauthenticated", async () => {
    const harness = await startHarness({ ai: adapterReturning(["a"]), user: null });
    try {
      const res = await trpcMutation(
        harness.baseUrl,
        "concepts.extract",
        { resumeId: harness.resumeId, jobId: harness.jobId },
      );
      expect(res.error?.code).toBe("UNAUTHORIZED");
    } finally {
      await harness.close();
    }
  });

  it("returns NOT_FOUND for missing resume", async () => {
    const harness = await startHarness({ ai: adapterReturning(["a"]) });
    try {
      const res = await trpcMutation(
        harness.baseUrl,
        "concepts.extract",
        { resumeId: "missing", jobId: harness.jobId },
        { token: "test-session" },
      );
      expect(res.error?.code).toBe("NOT_FOUND");
    } finally {
      await harness.close();
    }
  });

  it("ai returning no topics → INTERNAL_SERVER_ERROR", async () => {
    const harness = await startHarness({ ai: adapterReturning([]) });
    try {
      const res = await trpcMutation(
        harness.baseUrl,
        "concepts.extract",
        { resumeId: harness.resumeId, jobId: harness.jobId },
        { token: "test-session" },
      );
      expect(res.error?.code).toBe("INTERNAL_SERVER_ERROR");
      expect(res.error?.message).toMatch(/no topics/i);

      const rows = await harness.db.select().from(topicSets);
      expect(rows).toHaveLength(0);
    } finally {
      await harness.close();
    }
  });

  it("ai throwing surfaces INTERNAL_SERVER_ERROR", async () => {
    const failingAdapter: AiAdapter = {
      async generateQaItems() {
        return { items: [] } as never;
      },
      async extractTopics() {
        throw new Error("schema mismatch after retry");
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
        "concepts.extract",
        { resumeId: harness.resumeId, jobId: harness.jobId },
        { token: "test-session" },
      );
      expect(res.error?.code).toBe("INTERNAL_SERVER_ERROR");
    } finally {
      await harness.close();
    }
  });
});
