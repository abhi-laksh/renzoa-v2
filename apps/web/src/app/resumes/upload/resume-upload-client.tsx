"use client";

import {
  Alert,
  Button,
  Card,
  Group,
  Loader,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { IconAlertCircle, IconCloudUpload, IconArrowLeft } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useUploadResume } from "@/api-services/resume/hooks";

export function ResumeUploadClient() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const { mutate: uploadResume, isPending, error } = useUploadResume();

  function handleFileSelect(file: File) {
    if (file.type !== "application/pdf") {
      return;
    }
    setSelectedFile(file);
    if (!title) {
      setTitle(file.name.replace(/\.pdf$/i, ""));
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  }

  function handleSubmit() {
    if (!selectedFile) return;
    uploadResume(
      { file: selectedFile, title: title || undefined },
      {
        onSuccess: (resume) => {
          router.push(`/resumes/${resume.id}`);
        },
      },
    );
  }

  return (
    <Stack gap="lg" maw={600}>
      <Group>
        <Button
          variant="subtle"
          leftSection={<IconArrowLeft size={16} />}
          onClick={() => router.push("/resumes")}
        >
          Back to Resumes
        </Button>
      </Group>

      <Title order={2}>Upload Resume</Title>
      <Text c="dimmed">
        Upload your PDF resume. We&apos;ll extract the content and structure it for you.
      </Text>

      {error && (
        <Alert icon={<IconAlertCircle size={16} />} color="red" title="Upload failed">
          {error.message}
        </Alert>
      )}

      <Card
        withBorder
        radius="md"
        padding="xl"
        ta="center"
        style={{
          borderStyle: "dashed",
          borderColor: dragOver ? "var(--mantine-color-brand-6)" : undefined,
          backgroundColor: dragOver ? "var(--mantine-color-brand-0)" : undefined,
          cursor: "pointer",
        }}
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        <Stack gap="sm" align="center">
          <IconCloudUpload size={48} color={dragOver ? "var(--mantine-color-brand-6)" : "gray"} />
          {selectedFile ? (
            <>
              <Text fw={600}>{selectedFile.name}</Text>
              <Text size="sm" c="dimmed">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </Text>
            </>
          ) : (
            <>
              <Text fw={500}>Drop your PDF here or click to browse</Text>
              <Text size="sm" c="dimmed">
                PDF only, max 5MB
              </Text>
            </>
          )}
        </Stack>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          style={{ display: "none" }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFileSelect(file);
          }}
        />
      </Card>

      {selectedFile && (
        <TextInput
          label="Title (optional)"
          placeholder="My Resume"
          value={title}
          onChange={(e) => setTitle(e.currentTarget.value)}
          maxLength={100}
        />
      )}

      <Group>
        <Button
          disabled={!selectedFile || isPending}
          loading={isPending}
          leftSection={<IconCloudUpload size={16} />}
          onClick={handleSubmit}
        >
          Upload &amp; Parse
        </Button>
      </Group>
    </Stack>
  );
}
