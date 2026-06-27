import { describe, it, expect, vi } from "vitest";
import { tailorResume } from "../service";
import { resumeJsonSchema, type ResumeJson } from "../schema";
import type { AiAdapter } from "../../../adapters/ai";
import type { JobRow, ResumeRow, TailoredResumeRow } from "../../../db/schema";

const baseResume: ResumeJson = resumeJsonSchema.parse({
  basics: { name: "Jane Doe", email: "jane@example.com", links: [] },
  work: [{ company: "Co", title: "Engineer", startDate: "2022-01" }],
  skills: ["ts"],
});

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
  description: "Build great things",
  sourceUrl: null,
  createdAt: 1,
};

function fakeRepos() {
  let inserted: TailoredResumeRow | null = null;
  return {
    resumeRepo: { getById: vi.fn(async () => resumeRow) },
    jobsRepo: { getJobById: vi.fn(async () => job) },
    insertTailored: vi.fn(async (i): Promise<TailoredResumeRow> => {
      inserted = {
        id: "tr1",
        userId: i.userId,
        sourceResumeId: i.sourceResumeId,
        jobId: i.jobId,
        strategy: i.strategy,
        json: JSON.stringify(i.resume),
        createdAt: 1,
      } as unknown as TailoredResumeRow;
      return inserted;
    }),
    inserted: () => inserted,
  };
}

function fakeAi(): AiAdapter & { calls: number } {
  const adapter = {
    calls: 0,
    async tailorResumeEdits() {
      adapter.calls += 1;
      return {
        edits: [
          { op: "rewriteSummary" as const, value: "Tailored summary." },
          { op: "addSkill" as const, value: "kubernetes" },
        ],
      };
    },
  };
  return adapter as unknown as AiAdapter & { calls: number };
}

function buildDeps(repos: ReturnType<typeof fakeRepos>, ai: AiAdapter) {
  return {
    resumeRepo: { getById: repos.resumeRepo.getById, insertTailored: repos.insertTailored } as never,
    jobsRepo: repos.jobsRepo as never,
    ai,
  };
}

describe("tailorResume — happy path", () => {
  it("returns tailoredResumeId + valid resume, persists row, AI called once", async () => {
    const repos = fakeRepos();
    const ai = fakeAi();

    const out = await tailorResume(
      { userId: "u1", resumeId: "r1", jobId: "j1", strategy: "ats-keyword" },
      buildDeps(repos, ai),
    );

    expect(out.tailoredResumeId).toBe("tr1");
    expect(() => resumeJsonSchema.parse(out.resume)).not.toThrow();
    expect(out.resume.basics.summary).toBe("Tailored summary.");
    expect(out.resume.skills).toContain("kubernetes");
    expect(ai.calls).toBe(1);

    expect(repos.insertTailored).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "u1",
        sourceResumeId: "r1",
        jobId: "j1",
        strategy: "ats-keyword",
      }),
    );
    expect(repos.inserted()).not.toBeNull();
  });

  it("missing resume → NOT_FOUND", async () => {
    const repos = fakeRepos();
    repos.resumeRepo.getById = vi.fn(async () => null);
    await expect(
      tailorResume(
        { userId: "u1", resumeId: "r1", jobId: "j1", strategy: "ats-keyword" },
        buildDeps(repos, fakeAi()),
      ),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("missing job → NOT_FOUND", async () => {
    const repos = fakeRepos();
    repos.jobsRepo.getJobById = vi.fn(async () => null);
    await expect(
      tailorResume(
        { userId: "u1", resumeId: "r1", jobId: "j1", strategy: "ats-keyword" },
        buildDeps(repos, fakeAi()),
      ),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("AI failure → INTERNAL_SERVER_ERROR", async () => {
    const repos = fakeRepos();
    const ai: AiAdapter = {
      ...fakeAi(),
      tailorResumeEdits: async () => {
        throw new Error("boom");
      },
    } as unknown as AiAdapter;
    await expect(
      tailorResume(
        { userId: "u1", resumeId: "r1", jobId: "j1", strategy: "ats-keyword" },
        buildDeps(repos, ai),
      ),
    ).rejects.toMatchObject({ code: "INTERNAL_SERVER_ERROR" });
  });
});
