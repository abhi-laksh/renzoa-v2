import { vi } from "vitest";

export interface ApifyMockState {
  calls: Array<{ url: string; init?: RequestInit }>;
  reset: () => void;
}

export function installApifyFetchMock(handler: (req: Request) => Response | Promise<Response>): {
  state: ApifyMockState;
  restore: () => void;
} {
  const calls: ApifyMockState["calls"] = [];
  const original = globalThis.fetch;

  const spy = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;

    if (url.includes("api.apify.com")) {
      calls.push({ url, init });
      const req = new Request(url, init);
      return handler(req);
    }
    return original(input as RequestInfo, init);
  });

  globalThis.fetch = spy as unknown as typeof fetch;

  return {
    state: {
      calls,
      reset: () => {
        calls.length = 0;
      },
    },
    restore: () => {
      globalThis.fetch = original;
    },
  };
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}
