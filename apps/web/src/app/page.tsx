import { Badge, Card, Group, Stack, Text, Title } from "@mantine/core";
import { RootAppShell } from "@/components/layout/app-shell";
import { requireServerSession } from "@/lib/auth-server";

const dashboardItems = [
  "Google OAuth is active through Better Auth",
  "Session state is enforced on the server",
  "API and web clients now share a single auth contract",
];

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
              Your Renzoa workspace is protected by Better Auth. This page now renders only when a valid
              session is present, and the API session contract is shared across server and client code.
            </Text>
          </Stack>
        </Card>

        <Group align="stretch" grow>
          {dashboardItems.map((item) => (
            <Card key={item} padding="lg" radius="md" withBorder>
              <Text fw={600}>{item}</Text>
            </Card>
          ))}
        </Group>
      </Stack>
    </RootAppShell>
  );
}
