import request from "supertest";

export interface TrpcResult<T> {
  status: number;
  data: T | null;
  error: { message: string; code?: string } | null;
  raw: unknown;
}

function unwrap<T>(status: number, body: unknown): TrpcResult<T> {
  // Batched response is an array; unwrap first.
  const node = Array.isArray(body) ? body[0] : body;

  if (node && typeof node === "object" && "error" in node) {
    const errInner = (node as { error: { message: string; data?: { code?: string } } }).error;
    return {
      status,
      data: null,
      error: { message: errInner.message, code: errInner.data?.code },
      raw: body,
    };
  }
  if (node && typeof node === "object" && "result" in node) {
    const result = (node as { result: { data: unknown } }).result;
    return { status, data: result.data as T, error: null, raw: body };
  }
  return { status, data: null, error: { message: "Malformed response" }, raw: body };
}

export async function trpcMutation<T>(
  baseUrl: string,
  procedure: string,
  input: unknown,
  opts: { token?: string | null } = {},
): Promise<TrpcResult<T>> {
  const req = request(baseUrl)
    .post(`/trpc/${procedure}?batch=1`)
    .set("Content-Type", "application/json");
  if (opts.token) req.set("Authorization", `Bearer ${opts.token}`);
  const res = await req.send({ "0": input });
  return unwrap<T>(res.status, res.body);
}

export async function trpcQuery<T>(
  baseUrl: string,
  procedure: string,
  input: unknown,
  opts: { token?: string | null } = {},
): Promise<TrpcResult<T>> {
  const encoded = encodeURIComponent(JSON.stringify({ "0": input }));
  const url = `/trpc/${procedure}?batch=1&input=${encoded}`;
  const req = request(baseUrl).get(url);
  if (opts.token) req.set("Authorization", `Bearer ${opts.token}`);
  const res = await req.send();
  return unwrap<T>(res.status, res.body);
}
