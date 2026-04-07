import { beforeEach, describe, expect, it, vi } from "vitest";

const headersMock = vi.fn();
const redirectMock = vi.fn();

vi.mock("next/headers", () => ({
  headers: headersMock,
}));

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}));

describe("auth server helpers", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_API_URL = "http://localhost:8787";
  });

  it("returns null when the API reports no session", async () => {
    headersMock.mockResolvedValue(new Headers());
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            success: true,
            data: null,
            error: null,
            meta: {
              timestamp: new Date().toISOString(),
            },
          }),
          { status: 200 },
        ),
      ),
    );

    const { getServerSession } = await import("./auth-server");

    await expect(getServerSession()).resolves.toBeNull();
  });

  it("redirects to login when a protected request has no session", async () => {
    headersMock.mockResolvedValue(new Headers());
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            success: true,
            data: null,
            error: null,
            meta: {
              timestamp: new Date().toISOString(),
            },
          }),
          { status: 200 },
        ),
      ),
    );

    const { requireServerSession } = await import("./auth-server");

    await requireServerSession();

    expect(redirectMock).toHaveBeenCalledWith("/login");
  });

  it("redirects authenticated users away from login", async () => {
    headersMock.mockResolvedValue(new Headers());
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            success: true,
            data: {
              user: {
                id: "user-1",
                name: "Renzoa User",
                email: "user@example.com",
                emailVerified: true,
                image: null,
                createdAt: "2026-03-09T00:00:00.000Z",
                updatedAt: "2026-03-09T00:00:00.000Z",
              },
              session: {
                id: "session-1",
                expiresAt: "2026-03-10T00:00:00.000Z",
              },
            },
            error: null,
            meta: {
              timestamp: new Date().toISOString(),
            },
          }),
          { status: 200 },
        ),
      ),
    );

    const { redirectAuthenticatedUser } = await import("./auth-server");

    await redirectAuthenticatedUser();

    expect(redirectMock).toHaveBeenCalledWith("/");
  });
});
