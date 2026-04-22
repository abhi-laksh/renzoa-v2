"use client";

import Link from "next/link";
import {
  Alert,
  Anchor,
  Button,
  Card,
  Group,
  Loader,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { IconAlertCircle, IconArrowLeft, IconDownload } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useState } from "react";
import { useResume, getResumeDownloadUrl } from "@/api-services/resume/hooks";
import { ResumeStatusBadge } from "./resume-status-badge";
import type { ResumeSection } from "@/api-services/resume/types";

function SectionCard({ section }: { section: ResumeSection }) {
  const data = section.data;

  return (
    <Card padding="lg" radius="md" withBorder>
      <Title order={5} mb="sm" tt="capitalize">
        {section.type.replace(/_/g, " ")}
      </Title>
      <Text size="sm" c="dimmed" style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
        {JSON.stringify(data, null, 2)}
      </Text>
    </Card>
  );
}

export function ResumeDetail({ id }: { id: string }) {
  const [refetchInterval, setRefetchInterval] = useState<number | false>(2000);
  const { data, isLoading } = useResume(id, { refetchInterval });

  const statusRef = data?.data?.status;
  if (
    refetchInterval !== false &&
    statusRef !== "parsing" &&
    statusRef !== "uploading" &&
    statusRef !== undefined
  ) {
    setRefetchInterval(false);
  }

  const resume = data?.data;

  if (isLoading) {
    return (
      <Group justify="center" py="xl">
        <Loader />
      </Group>
    );
  }

  if (!resume) {
    return (
      <Alert color="red" icon={<IconAlertCircle size={16} />} title="Resume not found">
        This resume does not exist or you don't have access to it.
      </Alert>
    );
  }

  const isProcessing = resume.status === "parsing" || resume.status === "uploading";

  return (
    <Stack gap="lg">
      <Group justify="space-between">
        <Stack gap={4}>
          <Anchor component={Link} href="/resumes" c="dimmed" size="sm">
            <Group gap={4}>
              <IconArrowLeft size={14} />
              My Resumes
            </Group>
          </Anchor>
          <Group gap="sm">
            <Title order={2}>{resume.title}</Title>
            <ResumeStatusBadge status={resume.status} />
          </Group>
          <Text c="dimmed" size="xs">
            Uploaded {dayjs(resume.createdAt).format("MMM D, YYYY [at] h:mm A")}
          </Text>
        </Stack>

        {resume.status === "parsed" && (
          <Button
            component="a"
            href={getResumeDownloadUrl(id)}
            target="_blank"
            leftSection={<IconDownload size={16} />}
            variant="light"
          >
            Download PDF
          </Button>
        )}
      </Group>

      {isProcessing && (
        <Card padding="xl" radius="lg" withBorder>
          <Stack align="center" gap="md" py="lg">
            <Loader size="lg" />
            <Text fw={500}>Parsing your resume...</Text>
            <Text c="dimmed" size="sm" ta="center">
              We're extracting and structuring your resume. This usually takes 15–30 seconds.
            </Text>
          </Stack>
        </Card>
      )}

      {resume.status === "failed" && (
        <Alert color="red" icon={<IconAlertCircle size={16} />} title="Parsing failed">
          We could not parse this resume. Please try uploading a text-based PDF.
        </Alert>
      )}

      {resume.status === "parsed" && resume.sections.length > 0 && (
        <Stack gap="sm">
          <Title order={4}>Parsed Sections</Title>
          {resume.sections
            .slice()
            .sort((a, b) => a.order - b.order)
            .map((section) => (
              <SectionCard key={section.id} section={section} />
            ))}
        </Stack>
      )}
    </Stack>
  );
}
