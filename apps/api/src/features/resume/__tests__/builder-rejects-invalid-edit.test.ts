import { describe, it, expect } from "vitest";
import { ResumeBuilder, applyTailorEdit } from "../builder";
import type { ResumeJson } from "../schema";
import type { TailorEdit } from "../strategies/types";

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

function seed(builder: ResumeBuilder): void {
  builder.setBasics(baseResume.basics);
  builder.mergeLinks(baseResume.basics.links);
  baseResume.work.forEach((entry) => builder.addWork(entry));
  builder.addSkill(baseResume.skills);
}

describe("ResumeBuilder rejects invalid tailor edits", () => {
  it("drops an edit that would violate the schema while keeping valid edits", () => {
    const builder = new ResumeBuilder();
    seed(builder);

    const edits: TailorEdit[] = [
      { op: "addSkill", skill: "kubernetes" },
      { op: "replaceWork", index: 0, value: { startDate: "not-a-valid-date" } },
      { op: "rewriteSummary", value: "Experienced engineer." },
    ];

    for (const edit of edits) {
      try {
        applyTailorEdit(builder, edit);
      } catch {
        // simulate the service's per-edit fallback: invalid edits are dropped
      }
    }

    const result = builder.build();
    expect(result.skills).toContain("kubernetes");
    expect(result.basics.summary).toBe("Experienced engineer.");
    expect(result.work[0]).toMatchObject(baseResume.work[0]);
  });

  it("replaceWorkAt on an out-of-range index throws", () => {
    const builder = new ResumeBuilder();
    seed(builder);
    expect(() => applyTailorEdit(builder, { op: "replaceWork", index: 99, value: {} })).toThrow();
  });
});
