import { describe, it, expect } from "vitest";
import { ZodError } from "zod";
import { ResumeBuilder } from "../../features/resume/builder";
import { sampleResumeJson, partialResumeJson } from "../helpers/fixtures";

describe("ResumeBuilder", () => {
  describe("build()", () => {
    it("returns complete resume with parseStatus=complete", () => {
      const result = new ResumeBuilder().setAll(sampleResumeJson).build();
      expect(result.parseStatus).toBe("complete");
      expect(result.basics.name).toBe("Jane Smith");
      expect(result.work).toHaveLength(2);
    });

    it("throws ZodError when basics is missing", () => {
      const builder = new ResumeBuilder();
      builder.setWork(sampleResumeJson.work);
      expect(() => builder.build()).toThrow(ZodError);
    });

    it("preserves all sections from setAll", () => {
      const result = new ResumeBuilder().setAll(sampleResumeJson).build();
      expect(result.education).toHaveLength(1);
      expect(result.skills).toHaveLength(2);
      expect(result.basics.email).toBe("jane@example.com");
    });

    it("last setter wins — setWork after setAll overrides work", () => {
      const result = new ResumeBuilder().setAll(sampleResumeJson).setWork([]).build();
      expect(result.work).toEqual([]);
    });
  });

  describe("buildPartial()", () => {
    it("returns parseStatus=partial", () => {
      const result = new ResumeBuilder().setBasics({ name: "John" }).buildPartial();
      expect(result.parseStatus).toBe("partial");
    });

    it("defaults empty arrays for missing sections", () => {
      const result = new ResumeBuilder().setBasics({ name: "John" }).buildPartial();
      expect(result.work).toEqual([]);
      expect(result.education).toEqual([]);
      expect(result.skills).toEqual([]);
    });

    it("preserves sections that were set", () => {
      const result = new ResumeBuilder()
        .setAll(partialResumeJson)
        .setWork(sampleResumeJson.work)
        .buildPartial();
      expect(result.work).toHaveLength(2);
      expect(result.basics.name).toBe("John Partial");
    });

    it("uses empty string name when basics not set", () => {
      const result = new ResumeBuilder().buildPartial();
      expect(result.basics.name).toBe("");
      expect(result.parseStatus).toBe("partial");
    });
  });

  describe("section setters", () => {
    it("setProjects / setCertifications / setLanguages populate optional fields", () => {
      const result = new ResumeBuilder()
        .setAll(sampleResumeJson)
        .setProjects([{ name: "OSS Tool", description: "A CLI tool" }])
        .setCertifications([{ name: "AWS SAA", issuer: "Amazon", date: "2023-06" }])
        .setLanguages([{ language: "English", fluency: "Native" }])
        .build();
      expect(result.projects).toHaveLength(1);
      expect(result.certifications).toHaveLength(1);
      expect(result.languages).toHaveLength(1);
    });
  });
});
