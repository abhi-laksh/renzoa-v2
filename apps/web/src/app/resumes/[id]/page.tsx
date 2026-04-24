"use client";

import {
  Alert,
  Badge,
  Container,
  Group,
  Loader,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { useParams } from "next/navigation";
import { useResumeDetail } from "@/api-services/resumes/hooks";
import { ResumeSectionView } from "@/components/resumes/resume-section";

export default function ResumeDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const { data, isLoading } = useResumeDetail(id);

  if (isLoading) {
    return (
      <Container size="md" py="xl">
        <Loader />
      </Container>
    );
  }

  const resume = data?.data;
  if (!resume) {
    return (
      <Container size="md" py="xl">
        <Text>Resume not found.</Text>
      </Container>
    );
  }

  return (
    <Container size="md" py="xl">
      <Stack gap="lg">
        <Group justify="space-between" align="flex-start">
          <Stack gap={4}>
            <Title order={2}>{resume.title}</Title>
            {resume.originalFileName ? (
              <Text size="sm" c="dimmed">
                {resume.originalFileName}
              </Text>
            ) : null}
          </Stack>
          <Badge size="lg">{resume.status}</Badge>
        </Group>

        {resume.status === "parsing" ? (
          <Alert color="blue" title="Parsing in progress">
            We are extracting structured data from your PDF. This usually takes
            a few seconds.
          </Alert>
        ) : null}

        {resume.status === "failed" ? (
          <Alert color="red" title="Parsing failed">
            {resume.errorMessage ?? "Something went wrong while parsing."}
          </Alert>
        ) : null}

        {resume.status === "parsed" ? (
          <Stack gap="md">
            {resume.sections.map((section) => (
              <ResumeSectionView key={section.id} section={section} />
            ))}
          </Stack>
        ) : null}
      </Stack>
    </Container>
  );
}
