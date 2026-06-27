import { describe, it, expect } from "vitest";
import { tailorStrategyRegistry, selectTailorStrategy } from "../strategies";
import { TAILOR_STRATEGIES, tailorResumeInput } from "../schema";

describe("tailor strategy switch", () => {
  it("each registered strategy has a distinct systemPrompt", () => {
    const prompts = TAILOR_STRATEGIES.map((key) => tailorStrategyRegistry[key].systemPrompt);
    expect(new Set(prompts).size).toBe(prompts.length);
  });

  it("selectTailorStrategy returns the strategy matching its own name", () => {
    for (const key of TAILOR_STRATEGIES) {
      expect(selectTailorStrategy(key).name).toBe(key);
    }
  });

  it("unknown strategy key is rejected at the input schema boundary", () => {
    const parsed = tailorResumeInput.safeParse({
      resumeId: "r1",
      jobId: "j1",
      strategy: "not-a-real-strategy",
    });
    expect(parsed.success).toBe(false);
  });

  it("defaults to ats-keyword when strategy omitted", () => {
    const parsed = tailorResumeInput.parse({ resumeId: "r1", jobId: "j1" });
    expect(parsed.strategy).toBe("ats-keyword");
  });
});
