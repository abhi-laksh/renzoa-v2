import { afterEach, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { eq } from "drizzle-orm";
import { startHarness, type Harness } from "../../../test/harness";
import { trpcMutation, trpcQuery } from "../../../test/trpc-client";
import { users } from "../../../db/schema";
import { SESSION_COOKIE_NAME } from "../service";
import type { User } from "../schema";

/**
 * Auth e2e tests — real better-sqlite3 in-memory DB, real Hono server, real
 * tRPC-over-HTTP. We never mock the DB or session crypto.
 *
 * NOTE on seams:
 *  - The harness's `resolveUser` swallows verifySession failures and falls
 *    back to the seeded user (see apps/api/src/test/harness.ts). To test
 *    "no user" semantics we pass `user: null` to the harness; to test "tampered
 *    token rejection" we also pass `user: null` because the harness fallback
 *    would otherwise mask the verify failure. This means the test asserts the
 *    *contract* (no user => UNAUTHORIZED) rather than directly exercising the
 *    production `verifySession` path. The unit-level verifySession behaviour
 *    is covered by its own tests / service.
 *
 *  - The Google sign-in callback flow (`auth.googleSignIn`) is intentionally
 *    left as `it.todo` because the only network seams are intra-module
 *    (`exchangeGoogleCode` and `verifyGoogleIdToken` are called from
 *    `signInWithGoogle` within the same module, so vi.mock cannot intercept
 *    them without refactoring production code). Implementing it would require
 *    either (a) mocking `globalThis.fetch` + the `./google-jwks` module + a
 *    real RSA-signed JWT, or (b) a small DI refactor of `signInWithGoogle`.
 */

interface MeResponse {
  id: string;
  email: string;
  name: string | null;
  picture: string | null;
}

/**
 * Send a tRPC query/mutation with a raw Cookie header (the trpc-client helper
 * only supports Authorization: Bearer).
 */
async function trpcWithCookie(
  baseUrl: string,
  procedure: string,
  opts: { method: "GET" | "POST"; input?: unknown; cookie?: string | null } = {
    method: "GET",
  },
) {
  if (opts.method === "GET") {
    const encoded = encodeURIComponent(
      JSON.stringify({ "0": { json: opts.input ?? null } }),
    );
    let req = request(baseUrl).get(`/trpc/${procedure}?batch=1&input=${encoded}`);
    if (opts.cookie) req = req.set("Cookie", opts.cookie);
    return req.send();
  }
  let req = request(baseUrl)
    .post(`/trpc/${procedure}?batch=1`)
    .set("Content-Type", "application/json");
  if (opts.cookie) req = req.set("Cookie", opts.cookie);
  return req.send({ "0": { json: opts.input ?? null } });
}

describe("auth.me", () => {
  describe("without credentials", () => {
    let harness: Harness;

    beforeEach(async () => {
      // Force resolveUser to always return null regardless of token presence.
      harness = await startHarness({ user: null });
    });
    afterEach(() => harness.close());

    it("returns UNAUTHORIZED when no cookie or token is present", async () => {
      const res = await trpcQuery<MeResponse>(harness.baseUrl, "auth.me", null);
      expect(res.error?.code).toBe("UNAUTHORIZED");
      expect(res.data).toBeNull();
    });

    it("returns UNAUTHORIZED when cookie is missing (raw HTTP)", async () => {
      const raw = await trpcWithCookie(harness.baseUrl, "auth.me", {
        method: "GET",
      });
      const body = Array.isArray(raw.body) ? raw.body[0] : raw.body;
      const errMsg =
        body?.error?.json?.message ?? body?.error?.message ?? "";
      const errCode =
        body?.error?.json?.data?.code ?? body?.error?.data?.code ?? "";
      expect(errCode === "UNAUTHORIZED" || /sign in/i.test(errMsg)).toBe(true);
    });
  });

  describe("with valid session", () => {
    let harness: Harness;

    beforeEach(async () => {
      harness = await startHarness();
    });
    afterEach(() => harness.close());

    it("returns the user when a valid session cookie is present", async () => {
      const raw = await trpcWithCookie(harness.baseUrl, "auth.me", {
        method: "GET",
        cookie: harness.cookie,
      });
      expect(raw.status).toBe(200);
      const body = raw.body[0];
      expect(body.error).toBeUndefined();
      const data = body.result.data.json ?? body.result.data;
      expect(data.id).toBe(harness.user.id);
      expect(data.email).toBe(harness.user.email);
    });

    it("returns the user when a Bearer token (Authorization header) is present", async () => {
      // harness.cookie is "rz_session=<token>"; strip the prefix for Bearer.
      const token = harness.cookie.split("=")[1];
      const res = await trpcQuery<MeResponse>(
        harness.baseUrl,
        "auth.me",
        null,
        { token },
      );
      expect(res.status).toBe(200);
      expect(res.data?.id).toBe(harness.user.id);
      expect(res.data?.email).toBe(harness.user.email);
    });
  });
});

describe("auth.signOut", () => {
  let harness: Harness;

  beforeEach(async () => {
    harness = await startHarness();
  });
  afterEach(() => harness.close());

  it("clears the session cookie (sets Max-Age=0 / past-dated expiry)", async () => {
    const raw = await trpcWithCookie(harness.baseUrl, "auth.signOut", {
      method: "POST",
      input: null,
      cookie: harness.cookie,
    });
    expect(raw.status).toBe(200);

    const setCookie = raw.headers["set-cookie"];
    expect(setCookie).toBeDefined();
    const joined = Array.isArray(setCookie) ? setCookie.join("\n") : String(setCookie);
    expect(joined).toContain(SESSION_COOKIE_NAME);
    // hono deleteCookie sets Max-Age=0 and an expired Expires.
    expect(joined).toMatch(/Max-Age=0|Expires=Thu, 01 Jan 1970/i);
  });

  it("is callable without a session (publicProcedure)", async () => {
    const raw = await trpcWithCookie(harness.baseUrl, "auth.signOut", {
      method: "POST",
      input: null,
    });
    expect(raw.status).toBe(200);
    const body = raw.body[0];
    expect(body.error).toBeUndefined();
  });
});

describe("auth.googleSignIn (callback flow)", () => {
  it.todo(
    "new user: creates users row + sets session cookie — blocked on intra-module seam in service.ts (exchangeGoogleCode / verifyGoogleIdToken called from signInWithGoogle within same module; vi.mock cannot intercept). Would need fetch+JWKS double-mock with a real RSA-signed JWT, or a small DI refactor.",
  );
  it.todo(
    "existing user: same googleSub returns same userId; picture/name update propagates to users row.",
  );

  /**
   * We can still verify the repository-level upsert contract end-to-end via
   * the AuthRepository on the harness DB — this exercises the same code path
   * the callback ultimately hits, without crossing the network seam.
   */
  describe("repository upsert (proxy for callback persistence)", () => {
    let harness: Harness;

    beforeEach(async () => {
      harness = await startHarness();
    });
    afterEach(() => harness.close());

    it("new googleSub inserts a new users row", async () => {
      const { AuthRepository } = await import("../repository");
      const repo = new AuthRepository(harness.db);

      const before = await harness.db.select().from(users);
      const created = await repo.upsertByGoogleSub({
        sub: "google-sub-brand-new",
        email: "new@example.com",
        name: "Brand New",
        picture: "https://example.com/p.png",
      });
      const after = await harness.db.select().from(users);

      expect(after.length).toBe(before.length + 1);
      expect(created.email).toBe("new@example.com");

      const row = await harness.db
        .select()
        .from(users)
        .where(eq(users.googleSub, "google-sub-brand-new"));
      expect(row).toHaveLength(1);
      expect(row[0].name).toBe("Brand New");
      expect(row[0].picture).toBe("https://example.com/p.png");
    });

    it("existing googleSub returns same userId and updates picture/name", async () => {
      const { AuthRepository } = await import("../repository");
      const repo = new AuthRepository(harness.db);

      const sub = `sub-${harness.user.id}`; // seeded by harness
      const first = await repo.upsertByGoogleSub({
        sub,
        email: harness.user.email,
        name: "Updated Name",
        picture: "https://example.com/new.png",
      });
      expect(first.id).toBe(harness.user.id);
      expect(first.name).toBe("Updated Name");
      expect(first.picture).toBe("https://example.com/new.png");

      const rows = await harness.db
        .select()
        .from(users)
        .where(eq(users.id, harness.user.id));
      expect(rows).toHaveLength(1);
      expect(rows[0].name).toBe("Updated Name");
      expect(rows[0].picture).toBe("https://example.com/new.png");
    });
  });
});

describe("auth.devSignIn (dev-only OAuth bypass)", () => {
  // This server is configured WITHOUT a tRPC transformer, so a batched POST
  // body is `{ "0": <input> }` (no `{json}` wrapper) and the response node is
  // `{ result: { data: <value> } }`.
  async function devSignIn(baseUrl: string, input: unknown) {
    return request(baseUrl)
      .post(`/trpc/auth.devSignIn?batch=1`)
      .set("Content-Type", "application/json")
      .send({ "0": input });
  }

  it("is FORBIDDEN when ENV !== 'dev'", async () => {
    const harness = await startHarness(); // default ENV="test"
    try {
      const raw = await devSignIn(harness.baseUrl, { email: "nope@example.com" });
      const body = Array.isArray(raw.body) ? raw.body[0] : raw.body;
      expect(body?.error?.data?.code).toBe("FORBIDDEN");
    } finally {
      await harness.close();
    }
  });

  it("creates a user + sets session cookie when ENV='dev'", async () => {
    const harness = await startHarness({ envOverrides: { ENV: "dev" } });
    try {
      const before = await harness.db.select().from(users);
      const raw = await devSignIn(harness.baseUrl, {
        email: "devuser@example.com",
        name: "Dev User",
      });
      expect(raw.status).toBe(200);

      const body = raw.body[0];
      expect(body.error).toBeUndefined();
      const data = body.result.data;
      expect(data.user.email).toBe("devuser@example.com");
      expect(data.sessionToken).toBeTruthy();

      const setCookie = raw.headers["set-cookie"];
      const joined = Array.isArray(setCookie) ? setCookie.join("\n") : String(setCookie);
      expect(joined).toContain(SESSION_COOKIE_NAME);

      const after = await harness.db.select().from(users);
      expect(after.length).toBe(before.length + 1);
      const row = await harness.db
        .select()
        .from(users)
        .where(eq(users.googleSub, "dev-devuser@example.com"));
      expect(row).toHaveLength(1);
    } finally {
      await harness.close();
    }
  });

  it("is idempotent — same email reuses the same user row", async () => {
    const harness = await startHarness({ envOverrides: { ENV: "dev" } });
    try {
      const first = await devSignIn(harness.baseUrl, { email: "repeat@example.com" });
      const second = await devSignIn(harness.baseUrl, { email: "repeat@example.com" });
      expect(first.body[0].result.data.user.id).toBe(
        second.body[0].result.data.user.id,
      );
    } finally {
      await harness.close();
    }
  });
});

describe("auth — session rejection", () => {
  let harness: Harness;

  beforeEach(async () => {
    // user: null forces resolveUser to ignore the token entirely. Tests that
    // when no authenticated user is produced, protected procedures 401.
    harness = await startHarness({ user: null });
  });
  afterEach(() => harness.close());

  it("rejects a tampered session token (no resolved user → UNAUTHORIZED)", async () => {
    const tampered = `${SESSION_COOKIE_NAME}=not.a.valid.jwt`;
    const raw = await trpcWithCookie(harness.baseUrl, "auth.me", {
      method: "GET",
      cookie: tampered,
    });
    const body = Array.isArray(raw.body) ? raw.body[0] : raw.body;
    const errCode =
      body?.error?.json?.data?.code ?? body?.error?.data?.code ?? "";
    expect(errCode).toBe("UNAUTHORIZED");
  });

  it("rejects a malformed bearer token (no resolved user → UNAUTHORIZED)", async () => {
    const res = await trpcQuery<MeResponse>(
      harness.baseUrl,
      "auth.me",
      null,
      { token: "garbage" },
    );
    expect(res.error?.code).toBe("UNAUTHORIZED");
  });
});

describe("auth — custom resolveUser plumbing", () => {
  it("allows the harness opts.user to inject an arbitrary user into protected procedures", async () => {
    const injected: User = {
      id: "injected-user-id",
      email: "injected@example.com",
      name: "Injected",
      picture: null,
    };
    const harness = await startHarness({ user: injected });
    try {
      const res = await trpcQuery<MeResponse>(
        harness.baseUrl,
        "auth.me",
        null,
        { token: "anything" },
      );
      expect(res.status).toBe(200);
      expect(res.data?.id).toBe("injected-user-id");
      expect(res.data?.email).toBe("injected@example.com");
    } finally {
      await harness.close();
    }
  });
});
