import { describe, expect, it } from "vitest";
import { ResumeBuilder } from "../src/features/resume/builder";

describe("ResumeBuilder", () => {
  it("builds canonical Resume from valid setters", () => {
    const b = new ResumeBuilder();
    b.setBasics({ name: "Jane Doe", email: "jane@example.com" });
    b.addWork({ company: "Co", title: "Eng", startDate: "2022-01" });
    b.addSkill(["TS", "ts", " TS "]);

    const out = b.build();
    expect(out.basics.name).toBe("Jane Doe");
    expect(out.work).toHaveLength(1);
    expect(out.skills).toEqual(["TS"]);
    expect(out.parseStatus).toBe("complete");
  });

  it("dedupes work entries by company+title+dates", () => {
    const b = new ResumeBuilder();
    b.setBasics({ name: "X" });
    b.addWork({ company: "Co", title: "Eng", startDate: "2022" });
    b.addWork({ company: "co", title: "ENG", startDate: "2022" });
    expect(b.build().work).toHaveLength(1);
  });

  it("dedupes links by normalised URL", () => {
    const b = new ResumeBuilder();
    b.setBasics({ name: "X" });
    b.mergeLinks([
      { label: "L1", url: "https://Example.com/a/" },
      { label: "L2", url: "https://example.com/a" },
    ]);
    expect(b.build().basics.links).toHaveLength(1);
  });

  it("throws INVALID_NAME when name fails validation", () => {
    const b = new ResumeBuilder();
    expect(() => b.setBasics({ name: "" })).toThrow(/INVALID_NAME/);
  });

  it("safeParse drops invalid entries and flips to partial", () => {
    const b = new ResumeBuilder();
    b.setBasics({ name: "Jane" });
    b.addWork({ company: "Co", title: "" } as never);
    expect(b.hadRejections()).toBe(true);
    expect(b.buildPartial().parseStatus).toBe("partial");
  });

  it("buildPartial returns parseStatus='partial'", () => {
    const b = new ResumeBuilder();
    b.setBasics({ name: "Jane" });
    expect(b.buildPartial().parseStatus).toBe("partial");
  });
});
