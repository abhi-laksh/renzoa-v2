import { describe, it, expect, vi } from "vitest";
import { tailorResume } from "../service";
import type { AiAdapter } from "../../../adapters/ai";
import type { JobRow, ResumeRow, TailoredResumeRow } from "../../../db/schema";
import type { ResumeJson } from "../schema";

const baseResume: ResumeJson = {
  basics: { name: "Ada Lovelace", summary: "Engineer.", links: [] },
  work: [
    {
      company: "Acme",
      title: "Engineer",
      startDate: "2020",
      endDate: "2022",
      description: "Built things.",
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
  uploadId: "up1",
  json: null,
  parseStatus: "complete",
  title: "Ada's Resume",
  content: baseResume as unknown as ResumeRow["content"],
  createdAt: 1,
  updatedAt: 1,
};

const job: JobRow = {
  id: "j1",
  userId: "u1",
  title: "Senior Engineer",
  company: "Acme",
  description: "Build distributed systems.",
  sourceUrl: null,
  createdAt: 1,
};

function fakeRepos() {
  let inserted: TailoredResumeRow | null = null;
  return {
    resumeRepo: {
      getById: vi.fn(async () => resumeRow),
      insertTailored: vi.fn(async (i): Promise<TailoredResumeRow> => {
        inserted = {
          id: "tr1",
          userId: i.userId,
          sourceResumeId: i.sourceResumeId,
          jobId: i.jobId,
          strategy: i.strategy,
          json: i.resume as unknown as TailoredResumeRow["json"],
          createdAt: 1,
        };
        return inserted;
      }),
    },
    jobsRepo: { getJobById: vi.fn(async () => job) },
    inserted: () => inserted,
  };
}

function fakeAi(edits: unknown[]): AiAdapter & { calls: number; lastPrompt: string | null } {
  const adapter = {
    calls: 0,
    lastPrompt: null as string | null,
    generateQaItems: async () => {
      throw new Error("not used");
    },
    extractTopics: async () => {
      throw new Error("not used");
    },
    generateCoverLetter: async () => {
      throw new Error("not used");
    },
    async tailorResume(_schema: unknown, { prompt }: { prompt: string }) {
      adapter.calls += 1;
      adapter.lastPrompt = prompt;
      return { edits };
    },
  };
  return adapter as AiAdapter & { calls: number; lastPrompt: string | null };
}

describe("tailorResume — happy path", () => {
  it("returns tailoredResumeId + Zod-valid resume, persists row, AI called once", async () => {
    const repos = fakeRepos();
    const ai = fakeAi([{ op: "rewriteSummary", value: "Tailored summary." }]);

    const out = await tailorResume(
      { userId: "u1", resumeId: "r1", jobId: "j1", strategy: "ats-keyword" },
      { resumeRepo: repos.resumeRepo as never, jobsRepo: repos.jobsRepo as never, ai },
    );

    expect(out.tailoredResumeId).toBe("tr1");
    expect(out.resume.basics.summary).toBe("Tailored summary.");
    expect(out.resume.parseStatus).toBe("complete");
    expect(ai.calls).toBe(1);
    expect(ai.lastPrompt).toContain("RESUME_");
    expect(ai.lastPrompt).toContain("JD_");

    const row = repos.inserted();
    expect(row).toMatchObject({ userId: "u1", sourceResumeId: "r1", jobId: "j1", strategy: "ats-keyword" });
  });

  it("missing resume → NOT_FOUND", async () => {
    const repos = fakeRepos();
    repos.resumeRepo.getById = vi.fn(async () => null);
    await expect(
      tailorResume(
        { userId: "u1", resumeId: "r1", jobId: "j1", strategy: "ats-keyword" },
        { resumeRepo: repos.resumeRepo as never, jobsRepo: repos.jobsRepo as never, ai: fakeAi([]) },
      ),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("missing job → NOT_FOUND", async () => {
    const repos = fakeRepos();
    repos.jobsRepo.getJobById = vi.fn(async () => null);
    await expect(
      tailorResume(
        { userId: "u1", resumeId: "r1", jobId: "j1", strategy: "ats-keyword" },
        { resumeRepo: repos.resumeRepo as never, jobsRepo: repos.jobsRepo as never, ai: fakeAi([]) },
      ),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("AI failure → INTERNAL_SERVER_ERROR", async () => {
    const repos = fakeRepos();
    const ai: AiAdapter = {
      generateQaItems: async () => {
        throw new Error("not used");
      },
      extractTopics: async () => {
        throw new Error("not used");
      },
      generateCoverLetter: async () => {
        throw new Error("not used");
      },
      tailorResume: async () => {
        throw new Error("rate limited");
      },
    };
    await expect(
      tailorResume(
        { userId: "u1", resumeId: "r1", jobId: "j1", strategy: "ats-keyword" },
        { resumeRepo: repos.resumeRepo as never, jobsRepo: repos.jobsRepo as never, ai },
      ),
    ).rejects.toMatchObject({ code: "INTERNAL_SERVER_ERROR" });
  });
});
