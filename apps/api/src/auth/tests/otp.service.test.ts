import { describe, expect, it, vi } from "vitest";
import { APIError } from "better-auth/api";
import { createOtpService } from "../otp.service";
import type { OtpConfig, OtpRepository, OtpSender } from "../otp.types";
import type { OtpKvRecord } from "../otp.dto";
import { sha256Hex } from "../../lib/otp/crypto";

const baseConfig: OtpConfig = {
  length: 6,
  ttlSeconds: 300,
  resendCooldownSeconds: 60,
  maxAttempts: 3,
  sessionTtlSeconds: 3600,
};

function createFakeRepository(initial: Record<string, OtpKvRecord> = {}): OtpRepository & {
  store: Map<string, OtpKvRecord>;
  users: Map<string, { id: string; email: string }>;
  sessions: Array<{ userId: string; token: string; expiresAt: Date }>;
} {
  const store = new Map(Object.entries(initial));
  const users = new Map<string, { id: string; email: string }>();
  const sessions: Array<{ userId: string; token: string; expiresAt: Date }> = [];

  return {
    store,
    users,
    sessions,
    async readKvRecord(email) {
      return store.get(`otp:${email.toLowerCase()}`) ?? null;
    },
    async writeKvRecord(email, record) {
      store.set(`otp:${email.toLowerCase()}`, record);
    },
    async deleteKvRecord(email) {
      store.delete(`otp:${email.toLowerCase()}`);
    },
    async upsertUserByEmail(email) {
      const key = email.toLowerCase();
      const existing = users.get(key);
      if (existing) {
        return {
          id: existing.id,
          name: "user",
          email: existing.email,
          emailVerified: true,
          image: null,
          createdAt: "2026-04-07T00:00:00.000Z",
          updatedAt: "2026-04-07T00:00:00.000Z",
        };
      }
      const id = `user-${users.size + 1}`;
      users.set(key, { id, email: key });
      return {
        id,
        name: "user",
        email: key,
        emailVerified: true,
        image: null,
        createdAt: "2026-04-07T00:00:00.000Z",
        updatedAt: "2026-04-07T00:00:00.000Z",
      };
    },
    async createSession(input) {
      const token = `tok-${sessions.length + 1}`;
      sessions.push({ userId: input.userId, token, expiresAt: input.expiresAt });
      return {
        id: `sess-${sessions.length}`,
        token,
        expiresAt: input.expiresAt.toISOString(),
        createdAt: "2026-04-07T00:00:00.000Z",
        updatedAt: "2026-04-07T00:00:00.000Z",
        ipAddress: input.ipAddress,
        userAgent: input.userAgent,
      };
    },
  };
}

describe("otp service", () => {
  describe("requestOtp", () => {
    it("writes KV and calls sender", async () => {
      const repository = createFakeRepository();
      const sender: OtpSender = { send: vi.fn().mockResolvedValue(undefined) };
      const service = createOtpService({ config: baseConfig, repository, sender });

      await service.requestOtp({ email: "User@Example.com" });

      expect(repository.store.has("otp:user@example.com")).toBe(true);
      expect(sender.send).toHaveBeenCalledWith("user@example.com", expect.any(String));
      const [, code] = (sender.send as ReturnType<typeof vi.fn>).mock.calls[0]!;
      expect(code).toMatch(/^\d{6}$/);
    });

    it("rejects a second request inside the cooldown window", async () => {
      const repository = createFakeRepository();
      const sender: OtpSender = { send: vi.fn().mockResolvedValue(undefined) };
      const service = createOtpService({ config: baseConfig, repository, sender });

      await service.requestOtp({ email: "a@b.co" });
      await expect(service.requestOtp({ email: "a@b.co" })).rejects.toMatchObject({
        body: { code: "OTP_COOLDOWN" },
      });
      expect(sender.send).toHaveBeenCalledTimes(1);
    });

    it("rolls back KV when the sender fails", async () => {
      const repository = createFakeRepository();
      const sender: OtpSender = {
        send: vi.fn().mockRejectedValue(new Error("smtp down")),
      };
      const service = createOtpService({ config: baseConfig, repository, sender });

      await expect(service.requestOtp({ email: "a@b.co" })).rejects.toBeInstanceOf(APIError);
      expect(repository.store.size).toBe(0);
    });
  });

  describe("verifyOtp", () => {
    async function seedRecord(
      repository: ReturnType<typeof createFakeRepository>,
      email: string,
      code: string,
      overrides: Partial<OtpKvRecord> = {},
    ) {
      const now = new Date();
      const record: OtpKvRecord = {
        hash: await sha256Hex(code),
        createdAt: now.toISOString(),
        expiresAt: new Date(now.getTime() + 300_000).toISOString(),
        attempts: 0,
        ...overrides,
      };
      repository.store.set(`otp:${email.toLowerCase()}`, record);
      return record;
    }

    it("issues session envelope + cookie on success", async () => {
      const repository = createFakeRepository();
      await seedRecord(repository, "a@b.co", "123456");

      const service = createOtpService({
        config: baseConfig,
        repository,
        sender: { send: vi.fn() },
      });

      const result = await service.verifyOtp({
        email: "a@b.co",
        code: "123456",
        ipAddress: "1.2.3.4",
        userAgent: "vitest",
      });

      expect(result.envelope.user.email).toBe("a@b.co");
      expect(result.cookie).toMatch(/better-auth\.session_token=tok-1/);
      expect(result.cookie).toMatch(/HttpOnly/);
      expect(repository.store.size).toBe(0);
      expect(repository.sessions).toHaveLength(1);
    });

    it("throws OTP_EXPIRED when the record is missing", async () => {
      const repository = createFakeRepository();
      const service = createOtpService({
        config: baseConfig,
        repository,
        sender: { send: vi.fn() },
      });

      await expect(
        service.verifyOtp({ email: "a@b.co", code: "123456", ipAddress: null, userAgent: null }),
      ).rejects.toMatchObject({ body: { code: "OTP_EXPIRED" } });
    });

    it("throws OTP_EXPIRED and deletes the record when expiresAt is past", async () => {
      const repository = createFakeRepository();
      await seedRecord(repository, "a@b.co", "123456", {
        expiresAt: new Date(Date.now() - 1000).toISOString(),
      });
      const service = createOtpService({
        config: baseConfig,
        repository,
        sender: { send: vi.fn() },
      });

      await expect(
        service.verifyOtp({ email: "a@b.co", code: "123456", ipAddress: null, userAgent: null }),
      ).rejects.toMatchObject({ body: { code: "OTP_EXPIRED" } });
      expect(repository.store.size).toBe(0);
    });

    it("increments attempts on mismatch and returns OTP_INVALID", async () => {
      const repository = createFakeRepository();
      await seedRecord(repository, "a@b.co", "123456");
      const service = createOtpService({
        config: baseConfig,
        repository,
        sender: { send: vi.fn() },
      });

      await expect(
        service.verifyOtp({ email: "a@b.co", code: "999999", ipAddress: null, userAgent: null }),
      ).rejects.toMatchObject({ body: { code: "OTP_INVALID" } });

      expect(repository.store.get("otp:a@b.co")?.attempts).toBe(1);
    });

    it("locks out and deletes the record after max attempts", async () => {
      const repository = createFakeRepository();
      await seedRecord(repository, "a@b.co", "123456", { attempts: baseConfig.maxAttempts - 1 });
      const service = createOtpService({
        config: baseConfig,
        repository,
        sender: { send: vi.fn() },
      });

      await expect(
        service.verifyOtp({ email: "a@b.co", code: "000000", ipAddress: null, userAgent: null }),
      ).rejects.toMatchObject({ body: { code: "OTP_TOO_MANY_ATTEMPTS" } });

      expect(repository.store.size).toBe(0);
    });
  });
});
