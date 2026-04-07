"use client";

import { Button } from "@mantine/core";
import { useRouter } from "next/navigation";
import { useSignOut } from "@/api-services/auth/hooks";

export function SignOutButton() {
  const router = useRouter();
  const signOut = useSignOut();

  return (
    <Button
      color="gray"
      loading={signOut.isPending}
      onClick={() =>
        signOut.mutate(undefined, {
          onSuccess: () => {
            router.replace("/login");
            router.refresh();
          },
        })
      }
      radius="md"
      variant="light"
    >
      Sign out
    </Button>
  );
}
