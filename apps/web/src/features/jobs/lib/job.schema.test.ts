import { describe, expect, it } from "vitest";
import { jobFormSchema } from "./job.schema";

describe("jobFormSchema", () => {
  it("accepts a valid job", () => {
    const result = jobFormSchema.safeParse({
      title: "Senior Engineer",
      company: "Acme",
      jdText: "Build great software.",
      url: "https://example.com/jobs/1",
    });
    expect(result.success).toBe(true);
  });

  it("accepts an empty url", () => {
    const result = jobFormSchema.safeParse({
      title: "Senior Engineer",
      company: "Acme",
      jdText: "Build great software.",
      url: "",
    });
    expect(result.success).toBe(true);
  });

  it("rejects a missing title", () => {
    const result = jobFormSchema.safeParse({
      title: "",
      company: "Acme",
      jdText: "Build great software.",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a non-http url", () => {
    const result = jobFormSchema.safeParse({
      title: "Senior Engineer",
      company: "Acme",
      jdText: "Build great software.",
      url: "ftp://example.com",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an oversize job description", () => {
    const result = jobFormSchema.safeParse({
      title: "Senior Engineer",
      company: "Acme",
      jdText: "a".repeat(32 * 1024 + 1),
    });
    expect(result.success).toBe(false);
  });
});
