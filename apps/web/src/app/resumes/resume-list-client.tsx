"use client";

import {
  ActionIcon,
  Badge,
  Button,
  Card,
  Group,
  Loader,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { IconPlus, IconTrash, IconFileText } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useDeleteResume, useResumes } from "@/api-services/resume/hooks";
import type { ResumeSummary } from "@/api-services/resume/types";

const STATUS_COLOR: Record<string, string> = {
  uploading: "blue",
  parsing: "yellow",
  parsed: "green",
  failed: "red",
};

function ResumeCard({ resume }: { resume: ResumeSummary }) {
  const router = useRouter();
  const { mutate: deleteResume, isPending: isDeleting } = useDeleteResume();

  return (
    <Card
      withBorder
      radius="md"
      padding="lg"
      style={{ cursor: resume.status === "parsed" ? "pointer" : "default" }}
      onClick={() => {
        if (resume.status === "parsed") {
          router.push(`/resumes/${resume.id}`);
        }
      }}
    >
      <Group justify="space-between" align="flex-start">
        <Stack gap={4} style={{ flex: 1 }}>
          <Group gap="xs">
            <IconFileText size={16} />
            <Text fw={600} lineClamp={1}>
              {resume.title}
            </Text>
          </Group>
          <Group gap="xs">
            <Badge color={STATUS_COLOR[resume.status] ?? "gray"} size="sm" variant="light">
              {resume.status}
            </Badge>
            {resume.originalFileName && (
              <Text size="xs" c="dimmed">
                {resume.originalFileName}
              </Text>
            )}
          </Group>
          <Text size="xs" c="dimmed">
            {new Date(resume.createdAt).toLocaleDateString()}
          </Text>
        </Stack>
        <ActionIcon
          variant="subtle"
          color="red"
          loading={isDeleting}
          onClick={(e) => {
            e.stopPropagation();
            if (confirm("Delete this resume?")) deleteResume(resume.id);
          }}
        >
          <IconTrash size={16} />
        </ActionIcon>
      </Group>
    </Card>
  );
}

export function ResumeListClient() {
  const router = useRouter();
  const { data, isLoading } = useResumes();
  const resumes = data?.data?.data ?? [];

  return (
    <Stack gap="lg">
      <Group justify="space-between">
        <Title order={2}>My Resumes</Title>
        <Button
          leftSection={<IconPlus size={16} />}
          onClick={() => router.push("/resumes/upload")}
        >
          Upload Resume
        </Button>
      </Group>

      {isLoading ? (
        <Loader />
      ) : resumes.length === 0 ? (
        <Card withBorder radius="md" padding="xl" ta="center">
          <Stack gap="md" align="center">
            <IconFileText size={48} color="gray" />
            <Text c="dimmed">No resumes yet. Upload your first resume to get started.</Text>
            <Button onClick={() => router.push("/resumes/upload")}>Upload Resume</Button>
          </Stack>
        </Card>
      ) : (
        <Stack gap="sm">
          {resumes.map((resume) => (
            <ResumeCard key={resume.id} resume={resume} />
          ))}
        </Stack>
      )}
    </Stack>
  );
}
