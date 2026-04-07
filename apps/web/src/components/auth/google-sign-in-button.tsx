"use client";

import { Button } from "@mantine/core";
import { IconBrandGoogle } from "@tabler/icons-react";
import { useStartGoogleSignIn } from "@/api-services/auth/hooks";

export function GoogleSignInButton() {
  const signIn = useStartGoogleSignIn();

  return (
    <Button
      className="h-11 w-full rounded-2xl border border-border bg-white text-sm font-medium shadow-none"
      color="plum"
      fullWidth
      leftSection={<IconBrandGoogle size={18} stroke={2.2} />}
      loaderProps={{ color: "plum.6" }}
      loading={signIn.isPending}
      onClick={() => signIn.mutate(window.location.origin)}
      variant="light"
    >
      Continue with Google
    </Button>
  );
}
