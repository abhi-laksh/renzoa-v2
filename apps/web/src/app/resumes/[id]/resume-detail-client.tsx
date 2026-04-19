"use client";

import {
  Alert,
  Badge,
  Button,
  Card,
  Group,
  Loader,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { IconAlertCircle, IconArrowLeft, IconRefresh } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useResume } from "@/api-services/resume/hooks";
import type { ResumeSection } from "@/api-services/resume/types";

const STATUS_COLOR: Record<string, string> = {
  uploading: "blue",
  parsing: "yellow",
  parsed: "green",
  failed: "red",
};

const SECTION_LABELS: Record<string, string> = {
  personal_info: "Personal Info",
  summary: "Summary",
  experience: "Experience",
  education: "Education",
  skills: "Skills",
  projects: "Projects",
  certifications: "Certifications",
  languages: "Languages",
  awards: "Awards",
};

function SectionCard({ section }: { section: ResumeSection }) {
  return (
    <Card withBorder radius="md" padding="md">
      <Stack gap="xs">
        <Text fw={600} size="sm" tt="uppercase" c="dimmed">
          {SECTION_LABELS[section.type] ?? section.type}
        </Text>
        <Text size="sm" style={{ whiteSpace: "pre-wrap", fontFamily: "monospace" }}>
          {JSON.stringify(section.data, null, 2)}
        </Text>
      </Stack>
    </Card>
  );
}

export function ResumeDetailClient({ resumeId }: { resumeId: string }) {
  const router = useRouter();
  const { data, isLoading, refetch } = useResume(resumeId);
  const resume = data?.data;

  if (isLoading) {
    return (
      <Stack align="center" py="xl">
        <Loader />
        <Text c="dimmed">Loading resume...</Text>
      </Stack>
    );
  }

  if (!resume) {
    return (
      <Alert icon={<IconAlertCircle size={16} />} color="red" title="Resume not found">
        This resume does not exist or you do not have access to it.
      </Alert>
    );
  }

  const isProcessing = resume.status === "uploading" || resume.status === "parsing";

  return (
    <Stack gap="lg">
      <Group>
        <Button
          variant="subtle"
          leftSection={<IconArrowLeft size={16} />}
          onClick={() => router.push("/resumes")}
        >
          Back to Resumes
        </Button>
      </Group>

      <Group justify="space-between">
        <Stack gap={4}>
          <Title order={2}>{resume.title}</Title>
          {resume.originalFileName && (
            <Text size="sm" c="dimmed">
              {resume.originalFileName}
            </Text>
          )}
        </Stack>
        <Badge color={STATUS_COLOR[resume.status] ?? "gray"} size="lg" variant="light">
          {resume.status}
        </Badge>
      </Group>

      {isProcessing && (
        <Card withBorder radius="md" padding="xl" ta="center">
          <Stack gap="md" align="center">
            <Loader size="lg" />
            <Text fw={500}>Parsing your resume...</Text>
            <Text size="sm" c="dimmed">
              This usually takes 15–30 seconds. The page will update automatically.
            </Text>
            <Button variant="subtle" leftSection={<IconRefresh size={16} />} onClick={() => refetch()}>
              Refresh
            </Button>
          </Stack>
        </Card>
      )}

      {resume.status === "failed" && (
        <Alert icon={<IconAlertCircle size={16} />} color="red" title="Parsing failed">
          We could not parse your resume. Please ensure it is a text-based PDF and try again.
        </Alert>
      )}

      {resume.status === "parsed" && resume.sections && resume.sections.length > 0 && (
        <Stack gap="sm">
          <Text fw={500} c="dimmed" size="sm">
            {resume.sections.length} sections extracted
          </Text>
          {resume.sections.map((section) => (
            <SectionCard key={section.id} section={section} />
          ))}
        </Stack>
      )}
    </Stack>
  );
}
