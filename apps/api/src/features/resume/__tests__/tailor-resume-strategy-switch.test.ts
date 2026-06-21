import { describe, it, expect } from "vitest";
import { pickStrategy, strategies, TAILOR_STRATEGIES } from "../strategies";
import type { JobRow } from "../../../db/schema";
import type { ResumeJson } from "../schema";

const resume: ResumeJson = {
  basics: { name: "Ada Lovelace", links: [] },
  work: [],
  education: [],
  projects: [],
  certifications: [],
  languages: [],
  skills: [],
  parseStatus: "complete",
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

describe("tailorResume — strategy registry switch", () => {
  it("each registered strategy builds a distinct prompt", () => {
    const prompts = TAILOR_STRATEGIES.map((key) => strategies[key].buildPrompt(resume, job));
    const unique = new Set(prompts);
    expect(unique.size).toBe(prompts.length);
  });

  it("each strategy's prompt carries a style marker distinguishing it from the others", () => {
    expect(strategies["ats-keyword"].buildPrompt(resume, job)).toContain("ATS keyword");
    expect(strategies.narrative.buildPrompt(resume, job)).toContain("narrative storytelling");
    expect(strategies.concise.buildPrompt(resume, job)).toContain("Style: concise");
  });

  it("unknown strategy key → tRPC BAD_REQUEST", () => {
    expect(() => pickStrategy("snarky")).toThrow(
      expect.objectContaining({ code: "BAD_REQUEST" }),
    );
  });
});
