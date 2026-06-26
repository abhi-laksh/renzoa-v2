import { describe, it, expect, vi } from "vitest";
import { tailorResume } from "../service";
import type { AiAdapter } from "../../../adapters/ai";
import type { JobRow, ResumeRow, TailoredResumeRow } from "../../../db/schema";
import type { ResumeJson } from "../schema";

const baseResume: ResumeJson = {
  basics: { name: "Jane Doe", links: [] },
  work: [{ company: "Acme", title: "Engineer" }],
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
  content: baseResume as unknown as ResumeRow["content"],
  json: null,
  parseStatus: "complete",
  title: null,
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
    resumeRepo: {
      getById: vi.fn(async (): Promise<ResumeRow | null> => resumeRow),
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
    },
    jobsRepo: { getJobById: vi.fn(async (): Promise<JobRow | null> => job) },
    inserted: () => inserted,
  };
}

function fakeAi(): AiAdapter & { calls: number; lastPrompt: string | null } {
  const adapter = {
    calls: 0,
    lastPrompt: null as string | null,
    async generateQaItems() {
      throw new Error("not used in this test");
    },
    async extractTopics() {
      throw new Error("not used in this test");
    },
    async generateCoverLetter() {
      throw new Error("not used in this test");
    },
    async tailorResume(_schema: unknown, { prompt }: { prompt: string }) {
      adapter.calls += 1;
      adapter.lastPrompt = prompt;
      return { edits: [{ op: "addSkill", skill: "kubernetes" }] } as never;
    },
  };
  return adapter;
}

describe("tailorResume — happy path", () => {
  it("returns tailoredResumeId + valid resume, persists row, AI called once", async () => {
    const repos = fakeRepos();
    const ai = fakeAi();

    const out = await tailorResume(
      { userId: "u1", resumeId: "r1", jobId: "j1", strategy: "ats-keyword" },
      { resumeRepo: repos.resumeRepo as never, jobsRepo: repos.jobsRepo as never, ai },
    );

    expect(out.tailoredResumeId).toBe("tr1");
    expect(out.resume.skills).toContain("kubernetes");
    expect(out.resume.parseStatus).toBe("complete");
    expect(ai.calls).toBe(1);

    const row = repos.inserted();
    expect(row).toMatchObject({
      userId: "u1",
      sourceResumeId: "r1",
      jobId: "j1",
      strategy: "ats-keyword",
    });
  });

  it("missing resume → NOT_FOUND", async () => {
    const repos = fakeRepos();
    repos.resumeRepo.getById = vi.fn(async () => null);
    await expect(
      tailorResume(
        { userId: "u1", resumeId: "r1", jobId: "j1", strategy: "ats-keyword" },
        { resumeRepo: repos.resumeRepo as never, jobsRepo: repos.jobsRepo as never, ai: fakeAi() },
      ),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("missing job → NOT_FOUND", async () => {
    const repos = fakeRepos();
    repos.jobsRepo.getJobById = vi.fn(async () => null);
    await expect(
      tailorResume(
        { userId: "u1", resumeId: "r1", jobId: "j1", strategy: "ats-keyword" },
        { resumeRepo: repos.resumeRepo as never, jobsRepo: repos.jobsRepo as never, ai: fakeAi() },
      ),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("AI failure → INTERNAL_SERVER_ERROR", async () => {
    const repos = fakeRepos();
    const ai: AiAdapter = {
      generateQaItems: async () => {
        throw new Error("not used in this test");
      },
      extractTopics: async () => {
        throw new Error("not used in this test");
      },
      generateCoverLetter: async () => {
        throw new Error("not used in this test");
      },
      tailorResume: async () => {
        throw new Error("AI_NoObjectGeneratedError");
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
