"use client";

import { Button, Group, Paper, Stack, Text } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useRef, useState } from "react";
import { useUploadResume } from "@/api-services/resumes/hooks";

const MAX_BYTES = 5 * 1024 * 1024;

export interface UploadDropzoneProps {
  onUploaded?: (id: string) => void;
}

export function UploadDropzone({ onUploaded }: UploadDropzoneProps) {
  const [fileName, setFileName] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mutation = useUploadResume();

  async function handleFile(file: File) {
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      notifications.show({
        color: "red",
        title: "Invalid file",
        message: "Please upload a PDF file.",
      });
      return;
    }
    if (file.size > MAX_BYTES) {
      notifications.show({
        color: "red",
        title: "File too large",
        message: "Maximum size is 5MB.",
      });
      return;
    }
    setFileName(file.name);
    const result = await mutation.mutateAsync({ file });
    if (result.data?.id && onUploaded) {
      onUploaded(result.data.id);
    }
  }

  return (
    <Paper withBorder p="lg" radius="md">
      <Stack gap="sm">
        <Text fw={600}>Upload your resume</Text>
        <Text c="dimmed" size="sm">
          PDF only, up to 5MB.
        </Text>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          style={{ display: "none" }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
          }}
        />
        <Group>
          <Button
            onClick={() => inputRef.current?.click()}
            loading={mutation.isPending}
          >
            Choose PDF
          </Button>
          {fileName ? <Text size="sm">{fileName}</Text> : null}
        </Group>
      </Stack>
    </Paper>
  );
}
