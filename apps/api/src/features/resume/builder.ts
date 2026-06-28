import {
  basicsSchema,
  certificationEntrySchema,
  educationEntrySchema,
  languageEntrySchema,
  linkSchema,
  projectEntrySchema,
  resumeJsonSchema,
  skillSchema,
  workEntrySchema,
  type Basics,
  type CertificationEntry,
  type EducationEntry,
  type LanguageEntry,
  type ProjectEntry,
  type ResumeJson,
  type WorkEntry,
} from "./schema";

interface BuilderState {
  basics: Partial<Basics>;
  work: WorkEntry[];
  education: EducationEntry[];
  projects: ProjectEntry[];
  certifications: CertificationEntry[];
  languages: LanguageEntry[];
  skills: string[];
}

function workKey(e: WorkEntry): string {
  return `${e.company.toLowerCase()}|${e.title.toLowerCase()}|${e.startDate ?? ""}|${e.endDate ?? ""}`;
}
function eduKey(e: EducationEntry): string {
  return `${e.institution.toLowerCase()}|${e.area ?? ""}|${e.startDate ?? ""}`;
}
function projKey(e: ProjectEntry): string {
  return `${e.name.toLowerCase()}|${e.url ?? ""}`;
}
function certKey(e: CertificationEntry): string {
  return `${e.name.toLowerCase()}|${e.issuer ?? ""}|${e.date ?? ""}`;
}
function langKey(e: LanguageEntry): string {
  return e.name.toLowerCase();
}

export class ResumeBuilder {
  private state: BuilderState = {
    basics: {},
    work: [],
    education: [],
    projects: [],
    certifications: [],
    languages: [],
    skills: [],
  };
  private rejected = 0;

  hadRejections(): boolean {
    return this.rejected > 0;
  }

  setBasics(basics: Partial<Basics>): this {
    const cleaned: Partial<Basics> = {};
    const fields = basicsSchema.shape;
    for (const key of Object.keys(basics) as (keyof Basics)[]) {
      if (key === "links") continue;
      const value = basics[key];
      if (value === undefined || value === null) continue;
      const fieldSchema = fields[key];
      const parsed = fieldSchema.safeParse(value);
      if (parsed.success) {
        (cleaned as Record<string, unknown>)[key] = parsed.data;
      } else {
        if (key === "name") {
          throw new Error(`INVALID_NAME: ${parsed.error.issues[0]?.message ?? "invalid"}`);
        }
        this.rejected += 1;
      }
    }
    this.state.basics = { ...this.state.basics, ...cleaned };
    return this;
  }

  mergeLinks(links: Array<{ label: string; url: string }>): this {
    const existing = this.state.basics.links ?? [];
    const normaliseUrl = (raw: string): string => {
      try {
        const u = new URL(raw);
        u.hostname = u.hostname.toLowerCase();
        u.pathname = u.pathname.replace(/\/+$/, "").toLowerCase();
        u.search = "";
        u.hash = "";
        return u.toString();
      } catch {
        return raw.trim().toLowerCase();
      }
    };
    const seen = new Set(existing.map((l) => normaliseUrl(l.url)));
    const merged = [...existing];
    for (const l of links) {
      const parsed = linkSchema.safeParse(l);
      if (!parsed.success) {
        this.rejected += 1;
        continue;
      }
      const key = normaliseUrl(parsed.data.url);
      if (!seen.has(key)) {
        merged.push(parsed.data);
        seen.add(key);
      }
    }
    this.state.basics.links = merged;
    return this;
  }

  addWork(entry: WorkEntry): this {
    const parsed = workEntrySchema.safeParse(entry);
    if (!parsed.success) {
      this.rejected += 1;
      return this;
    }
    const key = workKey(parsed.data);
    if (!this.state.work.some((e) => workKey(e) === key)) {
      this.state.work.push(parsed.data);
    }
    return this;
  }

  addEducation(entry: EducationEntry): this {
    const parsed = educationEntrySchema.safeParse(entry);
    if (!parsed.success) {
      this.rejected += 1;
      return this;
    }
    const key = eduKey(parsed.data);
    if (!this.state.education.some((e) => eduKey(e) === key)) {
      this.state.education.push(parsed.data);
    }
    return this;
  }

  addProject(entry: ProjectEntry): this {
    const parsed = projectEntrySchema.safeParse(entry);
    if (!parsed.success) {
      this.rejected += 1;
      return this;
    }
    const key = projKey(parsed.data);
    if (!this.state.projects.some((e) => projKey(e) === key)) {
      this.state.projects.push(parsed.data);
    }
    return this;
  }

  addCertification(entry: CertificationEntry): this {
    const parsed = certificationEntrySchema.safeParse(entry);
    if (!parsed.success) {
      this.rejected += 1;
      return this;
    }
    const key = certKey(parsed.data);
    if (!this.state.certifications.some((e) => certKey(e) === key)) {
      this.state.certifications.push(parsed.data);
    }
    return this;
  }

  addLanguage(entry: LanguageEntry): this {
    const parsed = languageEntrySchema.safeParse(entry);
    if (!parsed.success) {
      this.rejected += 1;
      return this;
    }
    const key = langKey(parsed.data);
    if (!this.state.languages.some((e) => langKey(e) === key)) {
      this.state.languages.push(parsed.data);
    }
    return this;
  }

  setSummary(summary: string): this {
    const parsed = basicsSchema.shape.summary.safeParse(summary);
    if (!parsed.success) {
      throw new Error(`INVALID_SUMMARY: ${parsed.error.issues[0]?.message ?? "invalid"}`);
    }
    this.state.basics.summary = parsed.data;
    return this;
  }

  replaceWork(entries: WorkEntry[]): this {
    const parsed: WorkEntry[] = [];
    for (const entry of entries) {
      const result = workEntrySchema.safeParse(entry);
      if (!result.success) {
        throw new Error(`INVALID_WORK_ENTRY: ${result.error.issues[0]?.message ?? "invalid"}`);
      }
      parsed.push(result.data);
    }
    this.state.work = parsed;
    return this;
  }

  replaceSkills(skills: string[]): this {
    const seen = new Set<string>();
    const cleaned: string[] = [];
    for (const s of skills) {
      const result = skillSchema.safeParse(s.trim());
      if (!result.success) {
        throw new Error(`INVALID_SKILL: ${result.error.issues[0]?.message ?? "invalid"}`);
      }
      const key = result.data.toLowerCase();
      if (!seen.has(key)) {
        cleaned.push(result.data);
        seen.add(key);
      }
    }
    this.state.skills = cleaned;
    return this;
  }

  addSkill(skill: string | string[]): this {
    const incoming = Array.isArray(skill) ? skill : [skill];
    const seen = new Set(this.state.skills.map((s) => s.toLowerCase()));
    for (const s of incoming) {
      const trimmed = s.trim();
      if (!trimmed) continue;
      const key = trimmed.toLowerCase();
      if (!seen.has(key)) {
        this.state.skills.push(trimmed);
        seen.add(key);
      }
    }
    return this;
  }

  private snapshot() {
    return {
      basics: basicsSchema.parse({
        ...this.state.basics,
        links: this.state.basics.links ?? [],
      }),
      work: this.state.work,
      education: this.state.education,
      projects: this.state.projects,
      certifications: this.state.certifications,
      languages: this.state.languages,
      skills: this.state.skills,
    };
  }

  build(): ResumeJson {
    return resumeJsonSchema.parse({
      ...this.snapshot(),
      parseStatus: "complete",
    });
  }

  buildPartial(): ResumeJson {
    return resumeJsonSchema.parse({
      ...this.snapshot(),
      parseStatus: "partial",
    });
  }
}
