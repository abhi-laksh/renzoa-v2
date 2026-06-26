import { describe, it, expect, vi } from "vitest";
import { tailorCoverLetter } from "../service";
import type { AiAdapter } from "../../../adapters/ai";
import type { CoverLetterRow, JobRow, ResumeRow } from "../../../db/schema";

const resume: ResumeRow = {
  id: "r1",
  userId: "u1",
  title: "SWE",
  content: { skills: ["ts", "node"] } as unknown as ResumeRow["content"],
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
  let inserted: CoverLetterRow | null = null;
  return {
    resumeRepo: { getById: vi.fn(async () => resume) },
    jobsRepo: { getJobById: vi.fn(async () => job) },
    coverLetterRepo: {
      insert: vi.fn(async (i): Promise<CoverLetterRow> => {
        inserted = {
          id: "cl1",
          userId: i.userId,
          resumeId: i.resumeId,
          jobId: i.jobId,
          tone: i.tone,
          strategy: i.strategy,
          body: i.body,
          createdAt: 1,
          updatedAt: 1,
        };
        return inserted;
      }),
    },
    inserted: () => inserted,
  };
}

function fakeAi(): AiAdapter & { calls: number; lastPrompt: string | null } {
  const adapter = {
    calls: 0,
    lastPrompt: null as string | null,
    async generateCoverLetter({ prompt }: { prompt: string }) {
      adapter.calls += 1;
      adapter.lastPrompt = prompt;
      return { body: "Dear Hiring Team,\n\nGenerated body.\n\nSincerely,\nCandidate" };
    },
    async generateQaItems() {
      throw new Error("not used in this test");
    },
    async extractTopics() {
      throw new Error("not used in this test");
    },
    async tailorResume() {
      throw new Error("not used in this test");
    },
  };
  return adapter;
}

describe("tailorCoverLetter — happy path", () => {
  it("returns coverLetterId + body, persists non-empty row, AI called once", async () => {
    const repos = fakeRepos();
    const ai = fakeAi();
    const out = await tailorCoverLetter(
      { userId: "u1", resumeId: "r1", jobId: "j1", tone: "professional" },
      {
        resumeRepo: repos.resumeRepo as never,
        jobsRepo: repos.jobsRepo as never,
        coverLetterRepo: repos.coverLetterRepo as never,
        ai,
      },
    );

    expect(out.coverLetterId).toBe("cl1");
    expect(out.body.length).toBeGreaterThan(0);
    expect(ai.calls).toBe(1);
    expect(ai.lastPrompt).toContain("RESUME_");
    expect(ai.lastPrompt).toContain("JD_");

    const row = repos.inserted();
    expect(row).toMatchObject({
      userId: "u1",
      resumeId: "r1",
      jobId: "j1",
      tone: "professional",
      strategy: "professional",
    });
    expect(row?.body.length).toBeGreaterThan(0);
    expect(row?.body).not.toContain("system prompt");
  });

  it("missing resume → NOT_FOUND", async () => {
    const repos = fakeRepos();
    repos.resumeRepo.getById = vi.fn(async () => null);
    await expect(
      tailorCoverLetter(
        { userId: "u1", resumeId: "r1", jobId: "j1", tone: "professional" },
        {
          resumeRepo: repos.resumeRepo as never,
          jobsRepo: repos.jobsRepo as never,
          coverLetterRepo: repos.coverLetterRepo as never,
          ai: fakeAi(),
        },
      ),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("missing job → NOT_FOUND", async () => {
    const repos = fakeRepos();
    repos.jobsRepo.getJobById = vi.fn(async () => null);
    await expect(
      tailorCoverLetter(
        { userId: "u1", resumeId: "r1", jobId: "j1", tone: "professional" },
        {
          resumeRepo: repos.resumeRepo as never,
          jobsRepo: repos.jobsRepo as never,
          coverLetterRepo: repos.coverLetterRepo as never,
          ai: fakeAi(),
        },
      ),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("empty AI output → INTERNAL_SERVER_ERROR", async () => {
    const repos = fakeRepos();
    const ai: AiAdapter = {
      generateCoverLetter: async () => ({ body: "   " }),
      generateQaItems: async () => {
        throw new Error("not used in this test");
      },
      extractTopics: async () => {
        throw new Error("not used in this test");
      },
      tailorResume: async () => {
        throw new Error("not used in this test");
      },
    };
    await expect(
      tailorCoverLetter(
        { userId: "u1", resumeId: "r1", jobId: "j1", tone: "professional" },
        {
          resumeRepo: repos.resumeRepo as never,
          jobsRepo: repos.jobsRepo as never,
          coverLetterRepo: repos.coverLetterRepo as never,
          ai,
        },
      ),
    ).rejects.toMatchObject({ code: "INTERNAL_SERVER_ERROR" });
  });
});
