import { MantineProvider } from "@mantine/core";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { GoogleSignInButton } from "./google-sign-in-button";

const mutateMock = vi.fn();

vi.mock("@/api-services/auth/hooks", () => ({
  useStartGoogleSignIn: () => ({
    isPending: false,
    mutate: mutateMock,
  }),
}));

describe("GoogleSignInButton", () => {
  it("starts Google sign-in with the current origin", () => {
    render(
      <MantineProvider>
        <GoogleSignInButton />
      </MantineProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: /continue with google/i }));

    expect(mutateMock).toHaveBeenCalledWith(window.location.origin);
  });
});
