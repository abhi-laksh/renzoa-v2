import { Avatar, Badge, Stack, Text } from "@mantine/core";
import type { AuthUser } from "@/api-services/auth/types";
import { SignOutButton } from "@/components/auth/sign-out-button";

export function NavbarPlaceholder({ user }: { user: AuthUser }) {
  const initials = user.name
    ?.split(" ")
    .map((chunk) => chunk[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Stack gap="md">
      <Badge color="brand" variant="light" w="fit-content">
        Authenticated
      </Badge>
      <Avatar color="brand" radius="xl" size={56} src={user.image ?? undefined}>
        {initials ?? "R"}
      </Avatar>
      <div>
        <Text c="dimmed" size="sm">
          Signed in as {user.email ?? user.name ?? "Google user"}.
        </Text>
      </div>
      <SignOutButton />
    </Stack>
  );
}
