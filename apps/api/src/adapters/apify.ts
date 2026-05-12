import { TRPCError } from "@trpc/server";

export type ApifyErrorCode =
  | "RATE_LIMITED"
  | "EMPTY_PROFILE"
  | "PRIVATE_PROFILE"
  | "UPSTREAM_FAILURE";

export class ApifyError extends Error {
  constructor(public code: ApifyErrorCode, message: string) {
    super(message);
    this.name = "ApifyError";
  }
}

export interface ApifyAdapter {
  getProfile(url: string): Promise<unknown>;
}

export interface ApifyDeps {
  token: string;
  actorId?: string;
  fetch?: typeof fetch;
  endpoint?: string;
}

const DEFAULT_ACTOR = "harvestapi~linkedin-profile-scraper";
const DEFAULT_ENDPOINT = "https://api.apify.com";

function isPrivate(item: Record<string, unknown>): boolean {
  if (item.isPrivate === true || item.private === true) return true;
  const status = typeof item.status === "string" ? item.status.toLowerCase() : "";
  if (status.includes("private") || status.includes("restricted")) return true;
  const reason = typeof item.error === "string" ? item.error.toLowerCase() : "";
  if (reason.includes("private") || reason.includes("auth")) return true;
  return false;
}

function isMeaningful(item: Record<string, unknown>): boolean {
  if (!item) return false;
  if (item.firstName || item.lastName || item.fullName || item.name) return true;
  if (Array.isArray(item.experience) && item.experience.length > 0) return true;
  if (Array.isArray(item.education) && item.education.length > 0) return true;
  return false;
}

export function createApify(deps: ApifyDeps): ApifyAdapter {
  const fetcher = deps.fetch ?? fetch;
  const actorId = deps.actorId ?? DEFAULT_ACTOR;
  const endpoint = deps.endpoint ?? DEFAULT_ENDPOINT;

  return {
    async getProfile(url: string) {
      if (!deps.token) {
        throw new ApifyError("UPSTREAM_FAILURE", "Apify token not configured");
      }

      const runUrl = `${endpoint}/v2/acts/${actorId}/run-sync-get-dataset-items`;

      const res = await fetcher(runUrl, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${deps.token}`,
        },
        body: JSON.stringify({ profileUrls: [url], queries: [url] }),
      });

      if (res.status === 429) {
        throw new ApifyError("RATE_LIMITED", "Apify rate limit");
      }
      if (!res.ok) {
        throw new ApifyError("UPSTREAM_FAILURE", `Apify HTTP ${res.status}`);
      }

      let body: unknown;
      try {
        body = await res.json();
      } catch {
        throw new ApifyError("UPSTREAM_FAILURE", "Apify returned non-JSON");
      }

      const items = Array.isArray(body)
        ? body
        : Array.isArray((body as { items?: unknown }).items)
          ? ((body as { items: unknown[] }).items)
          : [];

      if (items.length === 0) {
        throw new ApifyError("EMPTY_PROFILE", "Apify dataset empty");
      }

      const item = items[0] as Record<string, unknown>;
      if (isPrivate(item)) {
        throw new ApifyError("PRIVATE_PROFILE", "Profile is private");
      }
      if (!isMeaningful(item)) {
        throw new ApifyError("EMPTY_PROFILE", "Apify item missing core fields");
      }

      return item;
    },
  };
}

export function apifyErrorToTRPC(err: unknown): TRPCError | null {
  if (!(err instanceof ApifyError)) return null;
  switch (err.code) {
    case "RATE_LIMITED":
      return new TRPCError({ code: "TOO_MANY_REQUESTS", message: err.message });
    case "PRIVATE_PROFILE":
      return new TRPCError({
        code: "UNPROCESSABLE_CONTENT",
        message: "PRIVATE_PROFILE: set profile to public to import",
      });
    case "EMPTY_PROFILE":
      return new TRPCError({
        code: "UNPROCESSABLE_CONTENT",
        message: "EMPTY_PROFILE: profile returned no data",
      });
    case "UPSTREAM_FAILURE":
    default:
      return new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "UPSTREAM_FAILURE" });
  }
}
