import type { ResumeBuilder } from "../resume/builder";
import type {
  CertificationEntry,
  EducationEntry,
  LanguageEntry,
  ProjectEntry,
  ResumeLink,
  WorkEntry,
} from "../resume/schema";

type Raw = Record<string, unknown>;

function pickString(...candidates: unknown[]): string | undefined {
  for (const c of candidates) {
    if (typeof c === "string") {
      const trimmed = c.trim();
      if (trimmed) return trimmed;
    }
  }
  return undefined;
}

function pickArray(value: unknown): Raw[] {
  return Array.isArray(value) ? (value.filter((v) => v && typeof v === "object") as Raw[]) : [];
}

function pickDate(value: unknown): string | undefined {
  if (typeof value === "string") return pickString(value);
  if (value && typeof value === "object") {
    const v = value as Raw;
    const year = v.year ?? (v as { y?: unknown }).y;
    const month = v.month ?? (v as { m?: unknown }).m;
    if (typeof year === "number") {
      return typeof month === "number"
        ? `${year}-${String(month).padStart(2, "0")}`
        : String(year);
    }
  }
  return undefined;
}

function buildName(raw: Raw): string | undefined {
  const full = pickString(raw.fullName, raw.name);
  if (full) return full;
  const first = pickString(raw.firstName);
  const last = pickString(raw.lastName);
  const joined = [first, last].filter(Boolean).join(" ").trim();
  return joined || undefined;
}

function buildLinks(raw: Raw): ResumeLink[] {
  const links: ResumeLink[] = [];
  const profile = pickString(raw.linkedinUrl, raw.url, raw.profileUrl);
  if (profile) links.push({ label: "LinkedIn", url: profile });

  const websites = pickArray(raw.websites);
  for (const w of websites) {
    const url = pickString(w.url, w.link);
    const label = pickString(w.label, w.name, w.type) ?? "Website";
    if (url) links.push({ label, url });
  }
  return links;
}

function mapWork(raw: Raw): WorkEntry | null {
  const company = pickString(raw.companyName, raw.company, (raw.company as Raw | undefined)?.name);
  const title = pickString(raw.position, raw.title, raw.role);
  if (!company || !title) return null;
  return {
    company,
    title,
    location: pickString(raw.location, raw.locationName),
    startDate: pickDate(raw.startDate ?? (raw as { starts?: unknown }).starts),
    endDate: pickDate(raw.endDate ?? (raw as { ends?: unknown }).ends),
    description: pickString(raw.description),
  };
}

function mapEducation(raw: Raw): EducationEntry | null {
  const institution = pickString(
    raw.schoolName,
    raw.institution,
    raw.school,
    (raw.school as Raw | undefined)?.name,
  );
  if (!institution) return null;
  return {
    institution,
    area: pickString(raw.fieldOfStudy, raw.area, raw.field),
    studyType: pickString(raw.degreeName, raw.degree, raw.studyType),
    startDate: pickDate(raw.startDate),
    endDate: pickDate(raw.endDate),
    score: pickString(raw.grade, raw.score),
  };
}

function mapProject(raw: Raw): ProjectEntry | null {
  const name = pickString(raw.title, raw.name);
  if (!name) return null;
  return {
    name,
    description: pickString(raw.description),
    url: pickString(raw.url, raw.link),
  };
}

function mapCertification(raw: Raw): CertificationEntry | null {
  const name = pickString(raw.name, raw.title);
  if (!name) return null;
  return {
    name,
    issuer: pickString(raw.issuer, raw.authority, raw.organisation, raw.organization),
    date: pickDate(raw.issueDate ?? raw.date),
  };
}

function mapLanguage(raw: Raw): LanguageEntry | null {
  const name = pickString(raw.name, raw.language);
  if (!name) return null;
  return {
    name,
    fluency: pickString(raw.proficiency, raw.fluency, raw.level),
  };
}

function mapSkills(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const s of raw) {
    if (typeof s === "string") {
      const trimmed = s.trim();
      if (trimmed) out.push(trimmed);
    } else if (s && typeof s === "object") {
      const name = pickString((s as Raw).name, (s as Raw).skill, (s as Raw).title);
      if (name) out.push(name);
    }
  }
  return out;
}

export function normaliseLinkedinIntoBuilder(rawPayload: unknown, builder: ResumeBuilder): void {
  const raw: Raw = (rawPayload && typeof rawPayload === "object" ? rawPayload : {}) as Raw;

  const name = buildName(raw);
  if (!name) {
    throw new Error("EMPTY_PROFILE: missing name");
  }

  builder.setBasics({
    name,
    headline: pickString(raw.headline, raw.subTitle),
    email: pickString(raw.email),
    phone: pickString(raw.phone, raw.phoneNumber),
    location: pickString(raw.location, raw.locationName, raw.addressWithCountry),
    summary: pickString(raw.about, raw.summary, raw.bio),
    picture: pickString(raw.profilePicture, raw.photo, raw.profilePicUrl),
  });

  const links = buildLinks(raw);
  if (links.length) builder.mergeLinks(links);

  for (const item of pickArray(raw.experience ?? raw.positions ?? raw.workExperience)) {
    const mapped = mapWork(item);
    if (mapped) builder.addWork(mapped);
  }

  for (const item of pickArray(raw.education ?? raw.educations)) {
    const mapped = mapEducation(item);
    if (mapped) builder.addEducation(mapped);
  }

  for (const item of pickArray(raw.projects)) {
    const mapped = mapProject(item);
    if (mapped) builder.addProject(mapped);
  }

  for (const item of pickArray(raw.certifications ?? raw.licenses)) {
    const mapped = mapCertification(item);
    if (mapped) builder.addCertification(mapped);
  }

  for (const item of pickArray(raw.languages)) {
    const mapped = mapLanguage(item);
    if (mapped) builder.addLanguage(mapped);
  }

  builder.addSkill(mapSkills(raw.skills));
}
