"use client";

import Link from "next/link";
import {
  ActionIcon,
  Anchor,
  Button,
  Card,
  Group,
  Loader,
  Modal,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconPlus, IconTrash } from "@tabler/icons-react";
import dayjs from "dayjs";
import { useState } from "react";
import { useDeleteResume, useResumes } from "@/api-services/resume/hooks";
import { ResumeStatusBadge } from "./resume-status-badge";

export function ResumeList() {
  const { data, isLoading } = useResumes();
  const { mutate: deleteResume, isPending: isDeleting } = useDeleteResume();
  const [opened, { open, close }] = useDisclosure(false);
  const [targetId, setTargetId] = useState<string | null>(null);

  function confirmDelete(id: string) {
    setTargetId(id);
    open();
  }

  function handleDelete() {
    if (targetId) {
      deleteResume(targetId);
    }
    close();
  }

  const resumes = data?.data?.data ?? [];

  return (
    <>
      <Group justify="space-between" mb="lg">
        <Title order={2}>My Resumes</Title>
        <Button component={Link} href="/resumes/upload" leftSection={<IconPlus size={16} />}>
          Upload Resume
        </Button>
      </Group>

      {isLoading && (
        <Group justify="center" py="xl">
          <Loader />
        </Group>
      )}

      {!isLoading && resumes.length === 0 && (
        <Card padding="xl" radius="lg" withBorder>
          <Stack align="center" gap="md" py="xl">
            <Text c="dimmed">You haven't uploaded any resumes yet.</Text>
            <Button component={Link} href="/resumes/upload" variant="light">
              Upload your first resume
            </Button>
          </Stack>
        </Card>
      )}

      <Stack gap="sm">
        {resumes.map((resume) => (
          <Card key={resume.id} padding="lg" radius="md" withBorder>
            <Group justify="space-between">
              <Stack gap={4}>
                <Group gap="xs">
                  <Anchor component={Link} href={`/resumes/${resume.id}`} fw={600}>
                    {resume.title}
                  </Anchor>
                  <ResumeStatusBadge status={resume.status} />
                </Group>
                <Text c="dimmed" size="xs">
                  Uploaded {dayjs(resume.createdAt).format("MMM D, YYYY")}
                </Text>
              </Stack>

              <ActionIcon
                color="red"
                loading={isDeleting && targetId === resume.id}
                onClick={() => confirmDelete(resume.id)}
                variant="subtle"
              >
                <IconTrash size={16} />
              </ActionIcon>
            </Group>
          </Card>
        ))}
      </Stack>

      <Modal
        centered
        opened={opened}
        onClose={close}
        title="Delete resume"
      >
        <Text mb="lg">Are you sure you want to delete this resume? This cannot be undone.</Text>
        <Group justify="flex-end">
          <Button variant="subtle" onClick={close}>
            Cancel
          </Button>
          <Button color="red" onClick={handleDelete}>
            Delete
          </Button>
        </Group>
      </Modal>
    </>
  );
}
