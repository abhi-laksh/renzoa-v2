import request from "supertest";
import type { TestServer } from "./server";

export interface TrpcResponse<T> {
  status: number;
  body: unknown;
  data?: T;
  error?: { code: number; message: string; data?: unknown };
}

export async function trpcMutation<T = unknown>(
  srv: TestServer,
  procedure: string,
  input: unknown,
  opts: { token?: string } = {},
): Promise<TrpcResponse<T>> {
  const req = request(srv.server)
    .post(`/trpc/${procedure}?batch=1`)
    .set("content-type", "application/json")
    .set("origin", srv.env.WEB_ORIGIN);

  if (opts.token) {
    req.set("authorization", `Bearer ${opts.token}`);
  }

  const res = await req.send({ "0": input });

  const body = res.body;
  if (Array.isArray(body) && body[0]) {
    const entry = body[0];
    if (entry.error) {
      return {
        status: res.status,
        body,
        error: {
          code: entry.error.data?.httpStatus ?? res.status,
          message: entry.error.message,
          data: entry.error.data,
        },
      };
    }
    return {
      status: res.status,
      body,
      data: entry.result?.data,
    };
  }
  return { status: res.status, body };
}
