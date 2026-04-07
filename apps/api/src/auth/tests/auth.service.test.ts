import { describe, expect, it, vi } from "vitest";
import { APIError } from "better-auth/api";
import { createAuthService } from "../auth.service";

describe("auth service", () => {
  it("returns null when no session is present", async () => {
    const service = createAuthService(
      {
        api: {
          getSession: vi.fn().mockResolvedValue(null),
        },
      },
      {
        findUserById: vi.fn(),
      },
    );

    await expect(service.getCurrentSession(new Headers())).resolves.toBeNull();
  });

  it("returns a normalized session payload when auth session exists", async () => {
    const service = createAuthService(
      {
        api: {
          getSession: vi.fn().mockResolvedValue({
            user: {
              id: "user-1",
            },
            session: {
              id: "session-1",
              expiresAt: new Date("2026-03-10T00:00:00.000Z"),
              token: null,
              createdAt: new Date("2026-03-09T00:00:00.000Z"),
              updatedAt: new Date("2026-03-09T01:00:00.000Z"),
            },
          }),
        },
      },
      {
        findUserById: vi.fn().mockResolvedValue({
          id: "user-1",
          name: "Renzoa User",
          email: "user@example.com",
          emailVerified: true,
          image: null,
          createdAt: "2026-03-09T00:00:00.000Z",
          updatedAt: "2026-03-09T01:00:00.000Z",
        }),
      },
    );

    await expect(service.getCurrentSession(new Headers())).resolves.toEqual({
      user: {
        id: "user-1",
        name: "Renzoa User",
        email: "user@example.com",
        emailVerified: true,
        image: null,
        createdAt: "2026-03-09T00:00:00.000Z",
        updatedAt: "2026-03-09T01:00:00.000Z",
      },
      session: {
        id: "session-1",
        expiresAt: "2026-03-10T00:00:00.000Z",
        token: null,
        createdAt: "2026-03-09T00:00:00.000Z",
        updatedAt: "2026-03-09T01:00:00.000Z",
        ipAddress: null,
        userAgent: null,
      },
    });
  });

  it("throws unauthorized when a required session is missing", async () => {
    const service = createAuthService(
      {
        api: {
          getSession: vi.fn().mockResolvedValue(null),
        },
      },
      {
        findUserById: vi.fn(),
      },
    );

    await expect(service.requireCurrentSession(new Headers())).rejects.toBeInstanceOf(APIError);
  });
});
