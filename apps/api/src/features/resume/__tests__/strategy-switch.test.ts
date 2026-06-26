import { describe, it, expect } from "vitest";
import { pickStrategy, strategies } from "../strategies";
import type { JobRow } from "../../../db/schema";
import type { ResumeJson } from "../schema";

const baseResume: ResumeJson = {
  basics: { name: "Jane Doe", links: [] },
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
  description: "Build stuff",
  sourceUrl: null,
  createdAt: 1,
};

describe("tailor-resume strategy switch", () => {
  it("each strategy produces a distinct prompt", () => {
    const prompts = Object.values(strategies).map((s) => s.buildPrompt(baseResume, job));
    const unique = new Set(prompts);
    expect(unique.size).toBe(prompts.length);
  });

  it("unknown strategy key → BAD_REQUEST", () => {
    expect(() => pickStrategy("unknown-strategy" as never)).toThrow(
      expect.objectContaining({ code: "BAD_REQUEST" }),
    );
  });
});
