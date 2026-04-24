"use client";

import { Badge, Divider, List, Stack, Text, Title } from "@mantine/core";
import dayjs from "dayjs";
import type { ResumeSection, SectionType } from "@/api-services/resumes/types";

function fmtDate(date?: string | null) {
  if (!date) return "";
  const parsed = dayjs(date);
  return parsed.isValid() ? parsed.format("MMM YYYY") : date;
}

function renderPersonalInfo(data: Record<string, unknown>) {
  return (
    <Stack gap={4}>
      {data.fullName ? <Title order={3}>{String(data.fullName)}</Title> : null}
      <Text c="dimmed" size="sm">
        {[data.email, data.phone, data.location].filter(Boolean).join(" • ")}
      </Text>
      {data.linkedinUrl ? (
        <Text size="sm">{String(data.linkedinUrl)}</Text>
      ) : null}
      {data.portfolioUrl ? (
        <Text size="sm">{String(data.portfolioUrl)}</Text>
      ) : null}
    </Stack>
  );
}

function renderSummary(data: Record<string, unknown>) {
  return <Text>{String(data.text ?? "")}</Text>;
}

interface ExperienceItem {
  company?: string;
  title?: string;
  location?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  current?: boolean;
  bullets?: string[];
}

function renderExperience(data: { items?: ExperienceItem[] }) {
  return (
    <Stack gap="md">
      {(data.items ?? []).map((item, i) => (
        <Stack key={i} gap={2}>
          <Text fw={600}>
            {item.title} — {item.company}
          </Text>
          <Text c="dimmed" size="sm">
            {[
              item.location,
              `${fmtDate(item.startDate)} – ${
                item.current ? "Present" : fmtDate(item.endDate)
              }`,
            ]
              .filter(Boolean)
              .join(" • ")}
          </Text>
          {item.bullets && item.bullets.length > 0 ? (
            <List size="sm">
              {item.bullets.map((b, j) => (
                <List.Item key={j}>{b}</List.Item>
              ))}
            </List>
          ) : null}
        </Stack>
      ))}
    </Stack>
  );
}

interface EducationItem {
  institution?: string;
  degree?: string | null;
  field?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  gpa?: string | null;
}

function renderEducation(data: { items?: EducationItem[] }) {
  return (
    <Stack gap="sm">
      {(data.items ?? []).map((item, i) => (
        <Stack key={i} gap={2}>
          <Text fw={600}>{item.institution}</Text>
          <Text size="sm">
            {[item.degree, item.field].filter(Boolean).join(", ")}
          </Text>
          <Text c="dimmed" size="sm">
            {fmtDate(item.startDate)} – {fmtDate(item.endDate)}
            {item.gpa ? ` • GPA ${item.gpa}` : ""}
          </Text>
        </Stack>
      ))}
    </Stack>
  );
}

function renderSkills(data: {
  categories?: Array<{ name: string; items: string[] }>;
}) {
  return (
    <Stack gap="sm">
      {(data.categories ?? []).map((cat, i) => (
        <Stack key={i} gap={4}>
          <Text fw={600}>{cat.name}</Text>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {cat.items.map((item, j) => (
              <Badge key={j} variant="light">
                {item}
              </Badge>
            ))}
          </div>
        </Stack>
      ))}
    </Stack>
  );
}

interface ProjectItem {
  name?: string;
  description?: string | null;
  url?: string | null;
  technologies?: string[];
  bullets?: string[];
}

function renderProjects(data: { items?: ProjectItem[] }) {
  return (
    <Stack gap="md">
      {(data.items ?? []).map((item, i) => (
        <Stack key={i} gap={2}>
          <Text fw={600}>{item.name}</Text>
          {item.description ? <Text size="sm">{item.description}</Text> : null}
          {item.technologies?.length ? (
            <Text c="dimmed" size="xs">
              {item.technologies.join(" • ")}
            </Text>
          ) : null}
          {item.bullets?.length ? (
            <List size="sm">
              {item.bullets.map((b, j) => (
                <List.Item key={j}>{b}</List.Item>
              ))}
            </List>
          ) : null}
        </Stack>
      ))}
    </Stack>
  );
}

interface CertItem {
  name?: string;
  issuer?: string | null;
  date?: string | null;
  url?: string | null;
}

function renderCertifications(data: { items?: CertItem[] }) {
  return (
    <Stack gap="sm">
      {(data.items ?? []).map((item, i) => (
        <Stack key={i} gap={2}>
          <Text fw={600}>{item.name}</Text>
          <Text c="dimmed" size="sm">
            {[item.issuer, fmtDate(item.date)].filter(Boolean).join(" • ")}
          </Text>
        </Stack>
      ))}
    </Stack>
  );
}

interface LangItem {
  language?: string;
  proficiency?: string | null;
}

function renderLanguages(data: { items?: LangItem[] }) {
  return (
    <Stack gap={4}>
      {(data.items ?? []).map((item, i) => (
        <Text key={i}>
          {item.language}
          {item.proficiency ? ` — ${item.proficiency}` : ""}
        </Text>
      ))}
    </Stack>
  );
}

interface AwardItem {
  name?: string;
  issuer?: string | null;
  date?: string | null;
  description?: string | null;
}

function renderAwards(data: { items?: AwardItem[] }) {
  return (
    <Stack gap="sm">
      {(data.items ?? []).map((item, i) => (
        <Stack key={i} gap={2}>
          <Text fw={600}>{item.name}</Text>
          <Text c="dimmed" size="sm">
            {[item.issuer, fmtDate(item.date)].filter(Boolean).join(" • ")}
          </Text>
          {item.description ? <Text size="sm">{item.description}</Text> : null}
        </Stack>
      ))}
    </Stack>
  );
}

const TITLES: Record<SectionType, string> = {
  personal_info: "Personal info",
  summary: "Summary",
  experience: "Experience",
  education: "Education",
  skills: "Skills",
  projects: "Projects",
  certifications: "Certifications",
  languages: "Languages",
  awards: "Awards",
};

export function ResumeSectionView({ section }: { section: ResumeSection }) {
  const data = (section.data ?? {}) as Record<string, unknown>;
  let body: React.ReactNode = null;
  switch (section.type) {
    case "personal_info":
      body = renderPersonalInfo(data);
      break;
    case "summary":
      body = renderSummary(data);
      break;
    case "experience":
      body = renderExperience(data as { items?: ExperienceItem[] });
      break;
    case "education":
      body = renderEducation(data as { items?: EducationItem[] });
      break;
    case "skills":
      body = renderSkills(
        data as { categories?: Array<{ name: string; items: string[] }> },
      );
      break;
    case "projects":
      body = renderProjects(data as { items?: ProjectItem[] });
      break;
    case "certifications":
      body = renderCertifications(data as { items?: CertItem[] });
      break;
    case "languages":
      body = renderLanguages(data as { items?: LangItem[] });
      break;
    case "awards":
      body = renderAwards(data as { items?: AwardItem[] });
      break;
    default:
      body = null;
  }

  return (
    <Stack gap="xs">
      <Title order={4}>{TITLES[section.type] ?? section.type}</Title>
      {body}
      <Divider my="sm" />
    </Stack>
  );
}
