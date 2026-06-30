import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { startHarness, type Harness } from "../../../test/harness";

let h: Harness;

beforeAll(async () => {
  h = await startHarness();
});

afterAll(async () => {
  await h.close();
});

function agent() {
  return request(h.baseUrl);
}

async function call(
  procedure: string,
  input: unknown,
  cookie: string | null,
  method: "POST" | "GET" = "POST",
) {
  const url = `/trpc/${procedure}`;
  if (method === "GET") {
    const qs = input === undefined ? "" : `?input=${encodeURIComponent(JSON.stringify(input))}`;
    let req = agent().get(url + qs);
    if (cookie) req = req.set("Cookie", cookie);
    return req;
  }
  let req = agent().post(url).send(input as object);
  if (cookie) req = req.set("Cookie", cookie);
  return req;
}

describe("resume router", () => {
  it("list returns only the caller's resumes", async () => {
    const res = await call("resume.list", undefined, h.cookie, "GET");
    expect(res.status).toBe(200);
    const items = res.body.result.data;
    expect(items).toHaveLength(1);
    expect(items[0].id).toBe(h.ids.resumeId);
    expect(items[0].name).toBe("Test User");
  });

  it("get returns the resume by id, scoped to the caller", async () => {
    const res = await call("resume.get", { id: h.ids.resumeId }, h.cookie, "GET");
    expect(res.status).toBe(200);
    expect(res.body.result.data.id).toBe(h.ids.resumeId);
    expect(res.body.result.data.data.basics.name).toBe("Test User");
  });

  it("get returns NOT_FOUND for another user's resume", async () => {
    const res = await call("resume.get", { id: h.ids.otherResumeId }, h.cookie, "GET");
    expect(res.status).toBe(404);
    expect(res.body.error.data.code).toBe("NOT_FOUND");
  });

  it("getByUploadId resolves the resume for the caller's upload", async () => {
    const res = await call(
      "resume.getByUploadId",
      { uploadId: h.ids.uploadId },
      h.cookie,
      "GET",
    );
    expect(res.status).toBe(200);
    expect(res.body.result.data.id).toBe(h.ids.resumeId);
  });

  it("status reports parsed + resumeId once parsing has completed", async () => {
    const res = await call("resume.status", { uploadId: h.ids.uploadId }, h.cookie, "GET");
    expect(res.status).toBe(200);
    expect(res.body.result.data).toEqual({ status: "parsed", resumeId: h.ids.resumeId });
  });

  it("status returns NOT_FOUND for another user's upload", async () => {
    const res = await call(
      "resume.status",
      { uploadId: h.ids.otherUploadId },
      h.cookie,
      "GET",
    );
    expect(res.status).toBe(404);
  });

  it("update persists edits and returns the updated resume", async () => {
    const updated = {
      basics: { name: "Updated Name", links: [] },
      work: [],
      education: [],
      projects: [],
      certifications: [],
      languages: [],
      skills: ["go"],
      parseStatus: "complete" as const,
    };
    const res = await call(
      "resume.update",
      { id: h.ids.resumeId, data: updated },
      h.cookie,
    );
    expect(res.status).toBe(200);
    expect(res.body.result.data.data.basics.name).toBe("Updated Name");

    const listRes = await call("resume.list", undefined, h.cookie, "GET");
    expect(listRes.body.result.data[0].name).toBe("Updated Name");
  });

  it("update returns NOT_FOUND for another user's resume", async () => {
    const res = await call(
      "resume.update",
      {
        id: h.ids.otherResumeId,
        data: {
          basics: { name: "Hijack", links: [] },
          work: [],
          education: [],
          projects: [],
          certifications: [],
          languages: [],
          skills: [],
          parseStatus: "complete",
        },
      },
      h.cookie,
    );
    expect(res.status).toBe(404);
  });

  it("rejects unauthenticated requests", async () => {
    const res = await call("resume.list", undefined, null, "GET");
    expect(res.status).toBe(401);
  });

  it("delete removes the resume and is idempotent against re-delete", async () => {
    const res = await call("resume.delete", { id: h.ids.otherResumeId }, h.otherCookie);
    expect(res.status).toBe(200);
    expect(res.body.result.data).toEqual({ ok: true });

    const again = await call("resume.delete", { id: h.ids.otherResumeId }, h.otherCookie);
    expect(again.status).toBe(404);
  });
});
