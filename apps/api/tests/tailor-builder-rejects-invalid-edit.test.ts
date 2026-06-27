import { describe, expect, it, vi } from "vitest";
import { ResumeBuilder } from "../src/features/resume/builder";
import { tailorResume } from "../src/features/resume/service";
import { resumeJsonSchema, type ResumeJson } from "../src/features/resume/schema";
import type { AiAdapter } from "../src/adapters/ai";
import type { JobRow, ResumeRow, TailoredResumeRow } from "../src/db/schema";

describe("ResumeBuilder edit setters reject invalid input", () => {
  it("setSummary throws on oversized value", () => {
    const b = new ResumeBuilder();
    b.setBasics({ name: "Jane" });
    expect(() => b.setSummary("x".repeat(5000))).toThrow(/INVALID_SUMMARY/);
  });

  it("replaceWorkAt throws on schema-violating entry", () => {
    const b = new ResumeBuilder();
    b.setBasics({ name: "Jane" });
    b.addWork({ company: "Co", title: "Eng", startDate: "2022-01" });
    expect(() => b.replaceWorkAt(0, { company: "", title: "Eng" } as never)).toThrow(
      /INVALID_WORK_ENTRY/,
    );
  });

  it("replaceWorkAt throws on out-of-range index", () => {
    const b = new ResumeBuilder();
    b.setBasics({ name: "Jane" });
    expect(() =>
      b.replaceWorkAt(0, { company: "Co", title: "Eng", startDate: "2022-01" }),
    ).toThrow(/WORK_INDEX_OUT_OF_RANGE/);
  });

  it("addSkillStrict throws on invalid skill", () => {
    const b = new ResumeBuilder();
    b.setBasics({ name: "Jane" });
    expect(() => b.addSkillStrict("")).toThrow(/INVALID_SKILL/);
  });

  it("valid edits still land after fixing the input", () => {
    const b = new ResumeBuilder();
    b.setBasics({ name: "Jane" });
    b.setSummary("A solid summary.");
    b.addSkillStrict("kubernetes");
    const out = b.build();
    expect(out.basics.summary).toBe("A solid summary.");
    expect(out.skills).toContain("kubernetes");
  });
});

const baseResume: ResumeJson = resumeJsonSchema.parse({
  basics: { name: "Jane Doe", links: [] },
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

function fakeAiWithEdits(edits: unknown[]): AiAdapter {
  return {
    tailorResumeEdits: async () => ({ edits }),
  } as unknown as AiAdapter;
}

describe("tailorResume — invalid edits fall back to base values", () => {
  it("drops an edit that violates the schema, keeps valid edits in the same batch", async () => {
    const onEditRejected = vi.fn();
    const insertTailored = vi.fn(async (i): Promise<TailoredResumeRow> => ({
      id: "tr1",
      userId: i.userId,
      sourceResumeId: i.sourceResumeId,
      jobId: i.jobId,
      strategy: i.strategy,
      json: JSON.stringify(i.resume),
      createdAt: 1,
    }) as unknown as TailoredResumeRow);

    const out = await tailorResume(
      { userId: "u1", resumeId: "r1", jobId: "j1", strategy: "ats-keyword" },
      {
        resumeRepo: { getById: async () => resumeRow, insertTailored } as never,
        jobsRepo: { getJobById: async () => job } as never,
        ai: fakeAiWithEdits([
          { op: "rewriteSummary", value: "Tailored for the role." },
          { op: "replaceWork", index: 0, value: { company: "", title: "Eng" } },
          { op: "addSkill", value: "" },
        ]),
        onEditRejected,
      },
    );

    expect(() => resumeJsonSchema.parse(out.resume)).not.toThrow();
    expect(out.resume.basics.summary).toBe("Tailored for the role.");
    expect(out.resume.work[0]).toMatchObject({ company: "Co", title: "Engineer" });
    expect(onEditRejected).toHaveBeenCalledWith(
      expect.objectContaining({ strategy: "ats-keyword", op: "replaceWork" }),
    );
    expect(onEditRejected).toHaveBeenCalledWith(
      expect.objectContaining({ strategy: "ats-keyword", op: "addSkill" }),
    );
  });
});
