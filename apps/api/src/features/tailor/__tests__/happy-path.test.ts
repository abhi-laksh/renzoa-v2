import { describe, it, expect, vi } from "vitest";
import { tailorResume } from "../service";
import type { AiAdapter } from "../../../adapters/ai";
import type { TailoredResumeRow, ResumeRow, JobRow } from "../../../db/schema";
import type { ResumeJson } from "../../resume/schema";

const baseResumeJson: ResumeJson = {
  basics: { name: "Jane Doe", email: "jane@example.com", links: [] },
  work: [{ company: "Acme", title: "Engineer", startDate: "2022-01" }],
  education: [],
  projects: [],
  certifications: [],
  languages: [],
  skills: ["TypeScript", "Node.js"],
  parseStatus: "complete",
};

const resumeRow: ResumeRow = {
  id: "r1",
  userId: "u1",
  uploadId: "up1",
  json: JSON.stringify(baseResumeJson),
  parseStatus: "complete",
  title: "Jane Doe Resume",
  content: null,
  createdAt: 1000,
  updatedAt: 1000,
};

const jobRow: JobRow = {
  id: "j1",
  userId: "u1",
  title: "Senior TypeScript Engineer",
  company: "TechCorp",
  description: "Looking for a senior TypeScript engineer with Node.js experience.",
  sourceUrl: null,
  createdAt: 1000,
};

const tailoredResumeJson: ResumeJson = {
  ...baseResumeJson,
  basics: { ...baseResumeJson.basics, summary: "Tailored summary for TechCorp" },
};

function fakeRepos() {
  let inserted: TailoredResumeRow | null = null;
  return {
    resumeRepo: { getById: vi.fn(async () => resumeRow) },
    jobsRepo: { getJobById: vi.fn(async () => jobRow) },
    tailoredRepo: {
      insert: vi.fn(async (i): Promise<TailoredResumeRow> => {
        inserted = {
          id: "tr1",
          userId: i.userId,
          sourceResumeId: i.sourceResumeId,
          jobId: i.jobId,
          strategy: i.strategy,
          json: JSON.stringify(i.data),
          createdAt: 1000,
          updatedAt: 1000,
        };
        return inserted;
      }),
    },
    inserted: () => inserted,
  };
}

function fakeAi(output: ResumeJson = tailoredResumeJson): AiAdapter & { calls: number; lastPrompt: string | null } {
  const adapter = {
    calls: 0,
    lastPrompt: null as string | null,
    async tailorResume({ prompt }: { prompt: string; schema: unknown }) {
      adapter.calls += 1;
      adapter.lastPrompt = prompt;
      return output;
    },
    generateQaItems: vi.fn(),
    extractTopics: vi.fn(),
    generateCoverLetter: vi.fn(),
  };
  return adapter as AiAdapter & { calls: number; lastPrompt: string | null };
}

describe("tailorResume — happy path", () => {
  it("returns tailoredResumeId + resume, persists row, AI called once", async () => {
    const repos = fakeRepos();
    const ai = fakeAi();

    const out = await tailorResume(
      { userId: "u1", resumeId: "r1", jobId: "j1", strategy: "ats-keyword" },
      {
        resumeRepo: repos.resumeRepo as never,
        jobsRepo: repos.jobsRepo as never,
        tailoredRepo: repos.tailoredRepo as never,
        ai,
      },
    );

    expect(out.tailoredResumeId).toBe("tr1");
    expect(out.resume.basics.name).toBe("Jane Doe");
    expect(ai.calls).toBe(1);

    const row = repos.inserted();
    expect(row).toMatchObject({
      userId: "u1",
      sourceResumeId: "r1",
      jobId: "j1",
      strategy: "ats-keyword",
    });
  });

  it("prompt contains resume and JD content", async () => {
    const repos = fakeRepos();
    const ai = fakeAi();

    await tailorResume(
      { userId: "u1", resumeId: "r1", jobId: "j1", strategy: "ats-keyword" },
      {
        resumeRepo: repos.resumeRepo as never,
        jobsRepo: repos.jobsRepo as never,
        tailoredRepo: repos.tailoredRepo as never,
        ai,
      },
    );

    expect(ai.lastPrompt).toContain("RESUME_");
    expect(ai.lastPrompt).toContain("JD_");
  });

  it("missing resume → NOT_FOUND", async () => {
    const repos = fakeRepos();
    repos.resumeRepo.getById = vi.fn(async () => null);

    await expect(
      tailorResume(
        { userId: "u1", resumeId: "r1", jobId: "j1", strategy: "ats-keyword" },
        {
          resumeRepo: repos.resumeRepo as never,
          jobsRepo: repos.jobsRepo as never,
          tailoredRepo: repos.tailoredRepo as never,
          ai: fakeAi(),
        },
      ),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("missing job → NOT_FOUND", async () => {
    const repos = fakeRepos();
    repos.jobsRepo.getJobById = vi.fn(async () => null);

    await expect(
      tailorResume(
        { userId: "u1", resumeId: "r1", jobId: "j1", strategy: "ats-keyword" },
        {
          resumeRepo: repos.resumeRepo as never,
          jobsRepo: repos.jobsRepo as never,
          tailoredRepo: repos.tailoredRepo as never,
          ai: fakeAi(),
        },
      ),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("AI adapter error → INTERNAL_SERVER_ERROR", async () => {
    const repos = fakeRepos();
    const ai = fakeAi();
    ai.tailorResume = async () => {
      throw new Error("rate limited");
    };

    await expect(
      tailorResume(
        { userId: "u1", resumeId: "r1", jobId: "j1", strategy: "ats-keyword" },
        {
          resumeRepo: repos.resumeRepo as never,
          jobsRepo: repos.jobsRepo as never,
          tailoredRepo: repos.tailoredRepo as never,
          ai,
        },
      ),
    ).rejects.toMatchObject({ code: "INTERNAL_SERVER_ERROR" });
  });
});

describe("tailorResume — strategy registry", () => {
  const strategies = ["ats-keyword", "narrative", "concise"] as const;

  for (const strategy of strategies) {
    it(`strategy ${strategy} produces a distinct prompt prefix`, async () => {
      const repos = fakeRepos();
      const ai = fakeAi();

      await tailorResume(
        { userId: "u1", resumeId: "r1", jobId: "j1", strategy },
        {
          resumeRepo: repos.resumeRepo as never,
          jobsRepo: repos.jobsRepo as never,
          tailoredRepo: repos.tailoredRepo as never,
          ai,
        },
      );

      expect(ai.lastPrompt).toContain(`Strategy: ${
        strategy === "ats-keyword" ? "ATS Keyword" : strategy === "narrative" ? "Narrative" : "Concise"
      }`);
    });
  }
});
