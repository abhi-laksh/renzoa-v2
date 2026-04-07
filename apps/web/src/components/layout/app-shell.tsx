import { AppShell, AppShellHeader, AppShellMain, AppShellNavbar, Group, Text } from "@mantine/core";
import type { ReactNode } from "react";
import type { AuthUser } from "@/api-services/auth/types";
import { RenzoaLogo } from "@/components/ui/renzoa-logo";
import { NavbarPlaceholder } from "./navbar-placeholder";

export function RootAppShell({
  children,
  user,
}: {
  children: ReactNode;
  user: AuthUser;
}) {
  return (
    <AppShell
      header={{ height: 64 }}
      navbar={{ width: 280, breakpoint: "sm" }}
      padding="lg"
    >
      <AppShellHeader px="lg">
        <Group h="100%" justify="space-between">
          <RenzoaLogo height={24} />
          <Text c="dimmed" size="sm">
            Authenticated Workspace
          </Text>
        </Group>
      </AppShellHeader>
      <AppShellNavbar p="lg">
        <NavbarPlaceholder user={user} />
      </AppShellNavbar>
      <AppShellMain>{children}</AppShellMain>
    </AppShell>
  );
}
