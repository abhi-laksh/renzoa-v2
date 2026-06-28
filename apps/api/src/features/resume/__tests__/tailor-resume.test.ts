import { describe, it, expect, vi } from "vitest";
import { tailorResume } from "../service";
import type { AiAdapter } from "../../../adapters/ai";
import type { JobRow, ResumeRow, TailoredResumeRow } from "../../../db/schema";
import type { ResumeJson } from "../schema";

const baseResume: ResumeJson = {
  basics: {
    name: "Jane Doe",
    summary: "Experienced engineer.",
    links: [],
  },
  work: [
    {
      company: "Acme",
      title: "Engineer",
      startDate: "2020",
      endDate: "Present",
      description: "Built things.",
    },
  ],
  education: [],
  projects: [],
  certifications: [],
  languages: [],
  skills: ["ts", "node"],
  parseStatus: "complete",
};

const resumeRow: ResumeRow = {
  id: "r1",
  userId: "u1",
  uploadId: "up1",
  json: JSON.stringify(baseResume),
  parseStatus: "complete",
  title: null,
  content: null,
  createdAt: 1,
  updatedAt: 1,
} as unknown as ResumeRow;

const job: JobRow = {
  id: "j1",
  userId: "u1",
  title: "Senior Engineer",
  company: "Acme",
  description: "Build stuff with TypeScript",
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
          json: JSON.stringify(i.resume),
          createdAt: 1,
        };
        return inserted;
      }),
    },
    jobsRepo: { getJobById: vi.fn(async () => job) },
    inserted: () => inserted,
  };
}

function fakeAi(
  edits: Record<string, unknown> = {},
): AiAdapter & { calls: number; lastPrompt: string | null } {
  const adapter = {
    calls: 0,
    lastPrompt: null as string | null,
    async tailorResume(_schema: unknown, input: { prompt: string }) {
      adapter.calls += 1;
      adapter.lastPrompt = input.prompt;
      return edits;
    },
  };
  return adapter as AiAdapter & { calls: number; lastPrompt: string | null };
}

describe("tailorResume — happy path", () => {
  it("applies summary/work/skills edits, persists a new row, never touches source", async () => {
    const repos = fakeRepos();
    const ai = fakeAi({
      summary: "Tailored summary for the JD.",
      work: [
        {
          company: "Acme",
          title: "Engineer",
          startDate: "2020",
          endDate: "Present",
          description: "Tailored, JD-relevant description.",
        },
      ],
      skills: ["typescript", "node"],
    });

    const out = await tailorResume(
      { userId: "u1", resumeId: "r1", jobId: "j1", strategy: "ats-keyword" },
      { resumeRepo: repos.resumeRepo as never, jobsRepo: repos.jobsRepo as never, ai },
    );

    expect(out.tailoredResumeId).toBe("tr1");
    expect(out.strategy).toBe("ats-keyword");
    expect(out.resume.basics.summary).toBe("Tailored summary for the JD.");
    expect(out.resume.work[0].description).toBe("Tailored, JD-relevant description.");
    expect(out.resume.skills).toEqual(["typescript", "node"]);
    expect(ai.calls).toBe(1);
    expect(ai.lastPrompt).toContain("RESUME_");
    expect(ai.lastPrompt).toContain("JD_");

    const inserted = repos.inserted();
    expect(inserted).toMatchObject({ userId: "u1", sourceResumeId: "r1", jobId: "j1" });
    expect(repos.resumeRepo.insertTailored).toHaveBeenCalledTimes(1);
  });

  it("falls back to base values when an edit fails builder validation", async () => {
    const repos = fakeRepos();
    const ai = fakeAi({
      summary: "x".repeat(5000), // exceeds max(4000) at the builder level
      skills: ["typescript"],
    });

    const out = await tailorResume(
      { userId: "u1", resumeId: "r1", jobId: "j1", strategy: "concise" },
      { resumeRepo: repos.resumeRepo as never, jobsRepo: repos.jobsRepo as never, ai },
    );

    expect(out.resume.basics.summary).toBe(baseResume.basics.summary);
    expect(out.resume.skills).toEqual(["typescript"]);
  });

  it("each strategy reaches its prompt and persists under its own name", async () => {
    for (const strategy of ["ats-keyword", "narrative", "concise"] as const) {
      const repos = fakeRepos();
      const ai = fakeAi({});
      const out = await tailorResume(
        { userId: "u1", resumeId: "r1", jobId: "j1", strategy },
        { resumeRepo: repos.resumeRepo as never, jobsRepo: repos.jobsRepo as never, ai },
      );
      expect(out.strategy).toBe(strategy);
      expect(ai.lastPrompt).toMatch(new RegExp(`Style: ${strategy}`, "i"));
    }
  });

  it("missing resume → NOT_FOUND", async () => {
    const repos = fakeRepos();
    repos.resumeRepo.getById = vi.fn(async () => null) as never;
    await expect(
      tailorResume(
        { userId: "u1", resumeId: "r1", jobId: "j1", strategy: "ats-keyword" },
        { resumeRepo: repos.resumeRepo as never, jobsRepo: repos.jobsRepo as never, ai: fakeAi() },
      ),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("missing job → NOT_FOUND", async () => {
    const repos = fakeRepos();
    repos.jobsRepo.getJobById = vi.fn(async () => null) as never;
    await expect(
      tailorResume(
        { userId: "u1", resumeId: "r1", jobId: "j1", strategy: "ats-keyword" },
        { resumeRepo: repos.resumeRepo as never, jobsRepo: repos.jobsRepo as never, ai: fakeAi() },
      ),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("AI call throwing → INTERNAL_SERVER_ERROR, no row persisted", async () => {
    const repos = fakeRepos();
    const ai: AiAdapter = {
      async tailorResume() {
        throw new Error("boom");
      },
    } as unknown as AiAdapter;
    await expect(
      tailorResume(
        { userId: "u1", resumeId: "r1", jobId: "j1", strategy: "ats-keyword" },
        { resumeRepo: repos.resumeRepo as never, jobsRepo: repos.jobsRepo as never, ai },
      ),
    ).rejects.toMatchObject({ code: "INTERNAL_SERVER_ERROR" });
    expect(repos.resumeRepo.insertTailored).not.toHaveBeenCalled();
  });
});
