"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Box,
  Button,
  Group,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  rem,
} from "@mantine/core";
import { IconAlertCircle, IconUpload } from "@tabler/icons-react";
import { useUploadResume } from "@/api-services/resume/hooks";

const MAX_SIZE = 5 * 1024 * 1024;

export function ResumeUploadForm() {
  const router = useRouter();
  const { mutateAsync, isPending } = useUploadResume();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0] ?? null;
    setError(null);

    if (!selected) {
      setFile(null);
      return;
    }

    if (selected.type !== "application/pdf") {
      setError("Only PDF files are accepted.");
      setFile(null);
      return;
    }

    if (selected.size > MAX_SIZE) {
      setError("File must be smaller than 5MB.");
      setFile(null);
      return;
    }

    setFile(selected);
    if (!title) {
      setTitle(selected.name.replace(/\.pdf$/i, "").replace(/[_-]/g, " ").trim());
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setError(null);

    try {
      const result = await mutateAsync({ file, title: title || undefined });
      router.push(`/resumes/${result.data?.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <Stack gap="md">
        {error && (
          <Alert color="red" icon={<IconAlertCircle size={16} />} title="Error">
            {error}
          </Alert>
        )}

        <Box
          style={{
            border: "2px dashed var(--mantine-color-gray-4)",
            borderRadius: "var(--mantine-radius-md)",
            padding: rem(32),
            cursor: "pointer",
            textAlign: "center",
            background: file ? "var(--mantine-color-green-0)" : undefined,
          }}
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf"
            style={{ display: "none" }}
            onChange={handleFileChange}
          />
          <Stack align="center" gap="xs">
            <ThemeIcon color={file ? "green" : "gray"} radius="xl" size="xl" variant="light">
              <IconUpload size={20} />
            </ThemeIcon>
            <Text fw={500} size="sm">
              {file ? file.name : "Click to select a PDF"}
            </Text>
            <Text c="dimmed" size="xs">
              PDF only, max 5MB
            </Text>
          </Stack>
        </Box>

        <TextInput
          label="Resume title"
          placeholder="My Resume"
          description="Optional. Defaults to the filename."
          value={title}
          onChange={(e) => setTitle(e.currentTarget.value)}
          maxLength={100}
        />

        <Group justify="flex-end">
          <Button
            type="submit"
            disabled={!file || isPending}
            loading={isPending}
            leftSection={<IconUpload size={16} />}
          >
            Upload & Parse
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
