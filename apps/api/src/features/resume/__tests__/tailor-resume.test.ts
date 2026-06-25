import { describe, it, expect, vi } from "vitest";
import { tailorResume } from "../service";
import type { AiAdapter, TailorResumePromptInput } from "../../../adapters/ai";
import type { JobRow, ResumeRow, TailoredResumeRow } from "../../../db/schema";
import type { ResumeJson, TailorStrategyName } from "../schema";

const baseResume: ResumeJson = {
  basics: { name: "Jane Doe", summary: "Engineer", links: [] },
  work: [
    {
      company: "Acme",
      title: "Engineer",
      startDate: "2020",
      endDate: "2022",
      description: "Built things",
    },
  ],
  education: [],
  projects: [],
  certifications: [],
  languages: [],
  skills: ["typescript"],
  parseStatus: "complete",
};

const resumeRow: ResumeRow = {
  id: "r1",
  userId: "u1",
  title: "SWE",
  content: baseResume as unknown as ResumeRow["content"],
  createdAt: 1,
  updatedAt: 1,
};

const job: JobRow = {
  id: "j1",
  userId: "u1",
  title: "Senior Engineer",
  company: "Acme",
  description: "Build stuff",
  sourceUrl: null,
  createdAt: 1,
};

function fakeRepos() {
  let inserted: TailoredResumeRow | null = null;
  return {
    resumeRepo: { getById: vi.fn(async () => resumeRow) },
    jobsRepo: { getById: vi.fn(async () => job) },
    insertTailored: vi.fn(async (i): Promise<TailoredResumeRow> => {
      inserted = {
        id: "tr1",
        userId: i.userId,
        sourceResumeId: i.sourceResumeId,
        jobId: i.jobId,
        strategy: i.strategy,
        json: JSON.stringify(i.resume),
        createdAt: 1,
      };
      return inserted;
    }),
    inserted: () => inserted,
  };
}

function fakeAi(
  envelope: { edits: unknown[] } = { edits: [] },
): AiAdapter & { calls: number; lastInput: TailorResumePromptInput | null } {
  const adapter = {
    calls: 0,
    lastInput: null as TailorResumePromptInput | null,
    async generateQaItems() {
      throw new Error("not supported in this test");
    },
    async extractTopics() {
      throw new Error("not supported in this test");
    },
    async generateCoverLetter() {
      throw new Error("not supported in this test");
    },
    async tailorResume(_schema: unknown, input: TailorResumePromptInput) {
      adapter.calls += 1;
      adapter.lastInput = input;
      return envelope as never;
    },
  };
  return adapter;
}

function makeDeps(ai: AiAdapter, repos: ReturnType<typeof fakeRepos>) {
  return {
    resumeRepo: {
      getById: repos.resumeRepo.getById,
      insertTailored: repos.insertTailored,
    } as never,
    jobsRepo: { getById: repos.jobsRepo.getById } as never,
    ai,
    userId: "u1",
  };
}

describe("tailorResume — happy path", () => {
  it("returns tailoredResumeId + resume, persists a row, AI called once with the strategy prompt", async () => {
    const repos = fakeRepos();
    const ai = fakeAi({ edits: [{ op: "addSkill", value: "node" }] });

    const out = await tailorResume(
      { resumeId: "r1", jobId: "j1", strategy: "ats-keyword" as TailorStrategyName },
      makeDeps(ai, repos),
    );

    expect(out.tailoredResumeId).toBe("tr1");
    expect(out.strategy).toBe("ats-keyword");
    expect(out.resume.skills).toContain("node");
    expect(ai.calls).toBe(1);
    expect(ai.lastInput?.strategy).toBe("ats-keyword");
    expect(ai.lastInput?.systemPrompt.length).toBeGreaterThan(0);

    const row = repos.inserted();
    expect(row).toMatchObject({ sourceResumeId: "r1", jobId: "j1", strategy: "ats-keyword" });
  });

  it("missing resume → NOT_FOUND", async () => {
    const repos = fakeRepos();
    repos.resumeRepo.getById = vi.fn(async () => null);
    const ai = fakeAi();
    await expect(
      tailorResume(
        { resumeId: "r1", jobId: "j1", strategy: "ats-keyword" as TailorStrategyName },
        makeDeps(ai, repos),
      ),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("missing job → NOT_FOUND", async () => {
    const repos = fakeRepos();
    repos.jobsRepo.getById = vi.fn(async () => null);
    const ai = fakeAi();
    await expect(
      tailorResume(
        { resumeId: "r1", jobId: "j1", strategy: "ats-keyword" as TailorStrategyName },
        makeDeps(ai, repos),
      ),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});

describe("tailorResume — strategy switch", () => {
  const strategies: TailorStrategyName[] = ["ats-keyword", "narrative", "concise"];

  it("each strategy produces a distinct system prompt", async () => {
    const prompts = new Set<string>();
    for (const strategy of strategies) {
      const repos = fakeRepos();
      const ai = fakeAi();
      await tailorResume({ resumeId: "r1", jobId: "j1", strategy }, makeDeps(ai, repos));
      expect(ai.lastInput?.strategy).toBe(strategy);
      prompts.add(ai.lastInput?.systemPrompt ?? "");
    }
    expect(prompts.size).toBe(strategies.length);
  });

  it("unknown strategy key → BAD_REQUEST", async () => {
    const repos = fakeRepos();
    const ai = fakeAi();
    await expect(
      tailorResume(
        { resumeId: "r1", jobId: "j1", strategy: "bogus" as TailorStrategyName },
        makeDeps(ai, repos),
      ),
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
});

describe("tailorResume — builder rejects invalid edits", () => {
  it("drops an invalid replaceWork edit (bad endDate) but still builds successfully", async () => {
    const repos = fakeRepos();
    const ai = fakeAi({
      edits: [
        {
          op: "replaceWork",
          index: 0,
          value: { endDate: "not-a-date-".padEnd(40, "x") },
        },
      ],
    });
    const out = await tailorResume(
      { resumeId: "r1", jobId: "j1", strategy: "ats-keyword" as TailorStrategyName },
      makeDeps(ai, repos),
    );
    expect(out.resume.work[0]).toMatchObject(baseResume.work[0]);
  });

  it("drops an oversized rewriteSummary edit but still builds successfully", async () => {
    const repos = fakeRepos();
    const ai = fakeAi({
      edits: [{ op: "rewriteSummary", value: "x".repeat(5000) }],
    });
    const out = await tailorResume(
      { resumeId: "r1", jobId: "j1", strategy: "ats-keyword" as TailorStrategyName },
      makeDeps(ai, repos),
    );
    expect(out.resume.basics.summary).toBe(baseResume.basics.summary);
  });

  it("mixed batch: invalid edit dropped, valid edit in same batch still lands", async () => {
    const repos = fakeRepos();
    const ai = fakeAi({
      edits: [
        { op: "rewriteSummary", value: "x".repeat(5000) },
        { op: "addSkill", value: "rust" },
      ],
    });
    const out = await tailorResume(
      { resumeId: "r1", jobId: "j1", strategy: "ats-keyword" as TailorStrategyName },
      makeDeps(ai, repos),
    );
    expect(out.resume.basics.summary).toBe(baseResume.basics.summary);
    expect(out.resume.skills).toContain("rust");
  });
});
