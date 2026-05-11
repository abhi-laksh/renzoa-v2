import { describe, expect, it } from "vitest";
import { linkedinUrlSchema } from "../src/features/linkedin-sync/schema";

describe("linkedinUrlSchema", () => {
  it.each([
    "https://www.linkedin.com/in/jane-doe",
    "https://linkedin.com/in/jane-doe",
    "https://www.linkedin.com/in/jane-doe/",
    "https://www.linkedin.com/in/jane_doe",
  ])("accepts %s", (input) => {
    expect(() => linkedinUrlSchema.parse(input)).not.toThrow();
  });

  it.each([
    "https://www.linkedin.com/company/foo",
    "https://www.linkedin.com/in/",
    "http://www.linkedin.com/in/jane",
    "https://www.facebook.com/in/jane",
    "not a url",
  ])("rejects %s", (input) => {
    expect(() => linkedinUrlSchema.parse(input)).toThrow();
  });

  it("normalises trailing slash + handle case", () => {
    const a = linkedinUrlSchema.parse("https://www.linkedin.com/in/Jane-Doe/");
    const b = linkedinUrlSchema.parse("https://www.linkedin.com/in/jane-doe");
    expect(a).toBe(b);
  });
});
