import { ResumeJsonSchema, ResumeJsonWithStatusSchema, type ResumeJson, type ResumeJsonWithStatus } from "../../schema/resume";

export class ResumeBuilder {
  private data: Partial<ResumeJson> = {};

  setBasics(basics: ResumeJson["basics"]) { this.data.basics = basics; return this; }
  setWork(work: ResumeJson["work"]) { this.data.work = work; return this; }
  setEducation(education: ResumeJson["education"]) { this.data.education = education; return this; }
  setSkills(skills: ResumeJson["skills"]) { this.data.skills = skills; return this; }
  setProjects(projects: ResumeJson["projects"]) { this.data.projects = projects; return this; }
  setCertifications(certs: ResumeJson["certifications"]) { this.data.certifications = certs; return this; }
  setLanguages(langs: ResumeJson["languages"]) { this.data.languages = langs; return this; }

  setAll(resume: ResumeJson) {
    Object.assign(this.data, resume);
    return this;
  }

  build(): ResumeJsonWithStatus {
    const validated = ResumeJsonSchema.parse(this.data);
    return ResumeJsonWithStatusSchema.parse({ ...validated, parseStatus: "complete" });
  }

  buildPartial(): ResumeJsonWithStatus {
    return ResumeJsonWithStatusSchema.parse({
      basics: { name: "", ...this.data.basics },
      work: this.data.work ?? [],
      education: this.data.education ?? [],
      skills: this.data.skills ?? [],
      projects: this.data.projects,
      certifications: this.data.certifications,
      languages: this.data.languages,
      parseStatus: "partial",
    });
  }
}
