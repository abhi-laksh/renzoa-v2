"use client";

import {
  ActionIcon,
  Badge,
  Container,
  Group,
  Loader,
  Stack,
  Table,
  Text,
  Title,
} from "@mantine/core";
import { IconTrash } from "@tabler/icons-react";
import dayjs from "dayjs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useDeleteResume,
  useResumesList,
} from "@/api-services/resumes/hooks";
import type { ResumeStatus } from "@/api-services/resumes/types";
import { UploadDropzone } from "@/components/resumes/upload-dropzone";

const STATUS_COLORS: Record<ResumeStatus, string> = {
  uploading: "gray",
  parsing: "blue",
  parsed: "green",
  failed: "red",
};

export default function ResumesPage() {
  const router = useRouter();
  const { data, isLoading } = useResumesList();
  const del = useDeleteResume();

  const items = data?.data?.items ?? [];

  return (
    <Container size="lg" py="xl">
      <Stack gap="xl">
        <Title order={2}>My resumes</Title>

        <UploadDropzone
          onUploaded={(id) => router.push(`/resumes/${id}`)}
        />

        {isLoading ? (
          <Loader />
        ) : items.length === 0 ? (
          <Text c="dimmed">
            No resumes yet. Upload your first one to get started.
          </Text>
        ) : (
          <Table verticalSpacing="sm" highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Title</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th>Created</Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {items.map((r) => (
                <Table.Tr key={r.id}>
                  <Table.Td>
                    <Link href={`/resumes/${r.id}`}>{r.title}</Link>
                  </Table.Td>
                  <Table.Td>
                    <Badge color={STATUS_COLORS[r.status]}>{r.status}</Badge>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">
                      {dayjs(r.createdAt).format("MMM D, YYYY")}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Group justify="flex-end">
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        onClick={() => del.mutate(r.id)}
                        aria-label="Delete resume"
                      >
                        <IconTrash size={16} />
                      </ActionIcon>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Stack>
    </Container>
  );
}
