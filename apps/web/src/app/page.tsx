import { Badge, Button, Card, Group, Stack, Text, Title } from "@mantine/core";
import { IconFileText } from "@tabler/icons-react";
import Link from "next/link";
import { RootAppShell } from "@/components/layout/app-shell";
import { requireServerSession } from "@/lib/auth-server";

export default async function Home() {
  const session = await requireServerSession();

  return (
    <RootAppShell user={session.user}>
      <Stack gap="lg">
        <Card padding="xl" radius="lg" shadow="sm" withBorder>
          <Stack gap="md">
            <Badge color="brand" variant="light" w="fit-content">
              Phase 1
            </Badge>
            <Title order={1}>Welcome back{session.user.name ? `, ${session.user.name}` : ""}.</Title>
            <Text c="dimmed" maw={640}>
              Upload your resume to get started. Renzoa will parse it into structured sections you
              can edit, analyze, and tailor to job descriptions.
            </Text>
            <Group>
              <Button component={Link} href="/resumes" leftSection={<IconFileText size={16} />}>
                My Resumes
              </Button>
              <Button component={Link} href="/resumes/upload" variant="outline">
                Upload Resume
              </Button>
            </Group>
          </Stack>
        </Card>
      </Stack>
    </RootAppShell>
  );
}
