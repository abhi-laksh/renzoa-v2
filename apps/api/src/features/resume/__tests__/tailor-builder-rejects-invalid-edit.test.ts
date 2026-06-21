import { describe, it, expect, vi, afterEach } from "vitest";
import { ResumeBuilder } from "../builder";
import { applyEdit } from "../service";
import type { TailorEdit } from "../strategies";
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

function seededBuilder(): ResumeBuilder {
  const builder = new ResumeBuilder();
  builder.setBasics(baseResume.basics);
  builder.mergeLinks(baseResume.basics.links);
  baseResume.work.forEach((w) => builder.addWork(w));
  builder.addSkill(baseResume.skills);
  return builder;
}

function applyEditsWithFallback(builder: ResumeBuilder, edits: TailorEdit[]): number {
  let rejected = 0;
  for (const edit of edits) {
    try {
      applyEdit(builder, edit);
    } catch {
      rejected += 1;
      console.warn("tailor.edit_rejected", { op: edit.op });
    }
  }
  return rejected;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("tailorResume — builder rejects invalid edits", () => {
  it("bad date in replaceWork.endDate → edit rejected, base value retained", () => {
    const builder = seededBuilder();
    const edit: TailorEdit = { op: "replaceWork", index: 0, value: { endDate: "garbage" } };
    applyEditsWithFallback(builder, [edit]);
    const result = builder.build();
    expect(result.work[0]?.endDate).toBe(baseResume.work[0]?.endDate);
  });

  it("oversized rewriteSummary → edit rejected, base summary retained", () => {
    const builder = seededBuilder();
    const edit: TailorEdit = { op: "rewriteSummary", value: "x".repeat(5000) };
    applyEditsWithFallback(builder, [edit]);
    const result = builder.build();
    expect(result.basics.summary).toBe(baseResume.basics.summary);
  });

  it("oversized addSkill value → edit rejected, skill not added", () => {
    const builder = seededBuilder();
    const edit: TailorEdit = { op: "addSkill", value: "x".repeat(200) };
    applyEditsWithFallback(builder, [edit]);
    const result = builder.build();
    expect(result.skills).toEqual(baseResume.skills);
  });

  it("mixed batch — valid edits land, invalid edits drop to base, build stays Zod-valid", () => {
    const builder = seededBuilder();
    const edits: TailorEdit[] = [
      { op: "rewriteSummary", value: "Tailored summary." },
      { op: "rewriteSummary", value: "x".repeat(5000) },
      { op: "addSkill", value: "rust" },
      { op: "addSkill", value: "x".repeat(200) },
      { op: "replaceWork", index: 0, value: { endDate: "garbage" } },
    ];
    const rejected = applyEditsWithFallback(builder, edits);
    const result = builder.build();

    expect(rejected).toBe(3);
    expect(result.basics.summary).toBe("Tailored summary.");
    expect(result.skills).toContain("rust");
    expect(result.work[0]?.endDate).toBe(baseResume.work[0]?.endDate);
  });

  it("telemetry — console.warn called once per rejected edit", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const builder = seededBuilder();
    const edits: TailorEdit[] = [
      { op: "rewriteSummary", value: "x".repeat(5000) },
      { op: "addSkill", value: "x".repeat(200) },
    ];
    const rejected = applyEditsWithFallback(builder, edits);
    expect(rejected).toBe(2);
    expect(warnSpy).toHaveBeenCalledTimes(2);
  });
});
