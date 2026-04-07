import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import { LoginShowcase } from "@/components/auth/login-showcase";
import { RenzoaLogo } from "@/components/ui/renzoa-logo";
import { redirectAuthenticatedUser } from "@/lib/auth-server";
import { Anchor, Box, Stack, Text, Title } from "@mantine/core";

export default async function LoginPage() {
  await redirectAuthenticatedUser();

  return (
    <main className="min-h-dvh bg-background">
      <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-[1.55fr_0.9fr]">
        {/* Showcase — hidden on small screens, visible on lg+ */}
        <section className="hidden lg:block lg:border-r lg:border-border">
          <LoginShowcase />
        </section>

        <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-14 lg:py-0 bg-white">
          <Box className="w-full max-w-sm">
            <Stack className="gap-8">
              <RenzoaLogo height={32} />

              {/* Headline + subtitle — always visible, acts as showcase text on mobile */}
              <Stack className="gap-2">
                <Title
                  className="text-3xl leading-tight sm:text-4xl lg:text-5xl"
                  order={1}
                >
                  Login / Sign Up
                </Title>
                <Text c="plum.5" className="text-base leading-7">
                  You are just one step away from creating your resume!
                </Text>
              </Stack>

              {/* Showcase text — visible only on mobile/tablet where left panel is hidden */}
              <Box className="rounded-xl border border-border bg-white px-5 py-4 lg:hidden">
                <Text
                  className="font-heading text-xl font-bold leading-snug sm:text-2xl"
                  c="plum.8"
                >
                  Build Your Resume in Minutes
                </Text>
                <Text c="plum.5" className="mt-1 text-sm leading-6">
                  We save you time and effort so that you can focus on getting
                  hired faster.
                </Text>
              </Box>

              <GoogleSignInButton />

              <Text c="plum.4" className="text-center text-xs leading-5">
                By continuing, you agree to our{" "}
                <Anchor c="plum.5" className="text-xs underline" href="/terms">
                  Terms of Service
                </Anchor>{" "}
                and{" "}
                <Anchor
                  c="plum.5"
                  className="text-xs underline"
                  href="/privacy"
                >
                  Privacy Policy
                </Anchor>
                .
              </Text>
            </Stack>
          </Box>
        </section>
      </div>
    </main>
  );
}
