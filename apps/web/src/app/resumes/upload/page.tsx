import { Card, Stack, Text, Title } from "@mantine/core";
import { RootAppShell } from "@/components/layout/app-shell";
import { requireServerSession } from "@/lib/auth-server";
import { ResumeUploadForm } from "@/components/resume/resume-upload-form";

export const metadata = { title: "Upload Resume — Renzoa" };

export default async function UploadResumePage() {
  const session = await requireServerSession();

  return (
    <RootAppShell user={session.user}>
      <Stack gap="lg" maw={640} mx="auto">
        <div>
          <Title order={2}>Upload your resume</Title>
          <Text c="dimmed" mt={4}>
            Upload a PDF and we'll extract and structure your resume automatically.
          </Text>
        </div>

        <Card padding="xl" radius="lg" shadow="sm" withBorder>
          <ResumeUploadForm />
        </Card>
      </Stack>
    </RootAppShell>
  );
}
