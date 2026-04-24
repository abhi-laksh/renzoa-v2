import { describe, expect, it, vi, beforeEach } from "vitest";

vi.mock("../../lib/parser/pdf-parser", () => {
  return {
    extractText: vi.fn(),
    PdfEmptyError: class PdfEmptyError extends Error {
      constructor(m = "empty") {
        super(m);
        this.name = "PdfEmptyError";
      }
    },
    PdfPasswordProtectedError: class PdfPasswordProtectedError extends Error {
      constructor(m = "pw") {
        super(m);
        this.name = "PdfPasswordProtectedError";
      }
    },
    PdfCorruptError: class PdfCorruptError extends Error {
      constructor(m = "c") {
        super(m);
        this.name = "PdfCorruptError";
      }
    },
  };
});

vi.mock("../../lib/parser/llm-structurer", () => {
  return {
    structureResume: vi.fn(),
    LlmStructureError: class LlmStructureError extends Error {
      constructor(m = "l") {
        super(m);
        this.name = "LlmStructureError";
      }
    },
    LlmTransientError: class LlmTransientError extends Error {
      constructor(m = "t") {
        super(m);
        this.name = "LlmTransientError";
      }
    },
  };
});

const repoMocks = {
  getResumeById: vi.fn(),
  updateResumeStatus: vi.fn(async () => undefined),
  replaceResumeSections: vi.fn(async () => undefined),
  createResume: vi.fn(),
  listResumesByUser: vi.fn(),
  deleteResume: vi.fn(),
  getSectionsForResume: vi.fn(),
};

vi.mock("../../resume/resume.repository", () => ({
  createResumeRepository: () => repoMocks,
}));

vi.mock("../../db/index", () => ({
  createDb: () => ({}),
}));

vi.mock("../../lib/storage/r2", () => ({
  downloadFile: vi.fn(),
  resumeFileKey: (u: string, r: string) => `resumes/${u}/${r}.pdf`,
}));

import { handleParseResume } from "../handlers/parse-resume";
import { extractText } from "../../lib/parser/pdf-parser";
import {
  structureResume,
  LlmTransientError,
  LlmStructureError,
} from "../../lib/parser/llm-structurer";
import { downloadFile } from "../../lib/storage/r2";

const mockedExtract = vi.mocked(extractText);
const mockedStructure = vi.mocked(structureResume);
const mockedDownload = vi.mocked(downloadFile);

function makeEnv() {
  return {
    FILES: {} as R2Bucket,
    ANTHROPIC_API_KEY: "sk-test",
  } as never;
}

function parsingRow() {
  return {
    id: "r1",
    userId: "u1",
    status: "parsing",
    originalFileKey: "resumes/u1/r1.pdf",
  };
}

function r2Object() {
  return { arrayBuffer: async () => new ArrayBuffer(4) } as unknown as R2ObjectBody;
}

describe("handleParseResume", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("happy path writes sections and marks parsed", async () => {
    repoMocks.getResumeById
      .mockResolvedValueOnce(parsingRow())
      .mockResolvedValueOnce(parsingRow());
    mockedDownload.mockResolvedValue(r2Object() as never);
    mockedExtract.mockResolvedValue("hello resume");
    mockedStructure.mockResolvedValue({
      sections: [{ type: "summary" as const, data: { text: "hi" } }],
    });

    await handleParseResume({ resumeId: "r1", userId: "u1" }, makeEnv());

    expect(repoMocks.replaceResumeSections).toHaveBeenCalledOnce();
    expect(repoMocks.updateResumeStatus).toHaveBeenCalledWith(
      "r1",
      expect.objectContaining({ status: "parsed" }),
    );
  });

  it("empty PDF marks failed with no-text-extracted", async () => {
    repoMocks.getResumeById.mockResolvedValueOnce(parsingRow());
    mockedDownload.mockResolvedValue(r2Object() as never);
    const { PdfEmptyError } = await import("../../lib/parser/pdf-parser");
    mockedExtract.mockRejectedValue(new PdfEmptyError());

    await handleParseResume({ resumeId: "r1", userId: "u1" }, makeEnv());

    expect(repoMocks.updateResumeStatus).toHaveBeenCalledWith(
      "r1",
      expect.objectContaining({ status: "failed", errorMessage: "no-text-extracted" }),
    );
    expect(repoMocks.replaceResumeSections).not.toHaveBeenCalled();
  });

  it("password-protected PDF marks failed", async () => {
    repoMocks.getResumeById.mockResolvedValueOnce(parsingRow());
    mockedDownload.mockResolvedValue(r2Object() as never);
    const { PdfPasswordProtectedError } = await import("../../lib/parser/pdf-parser");
    mockedExtract.mockRejectedValue(new PdfPasswordProtectedError());

    await handleParseResume({ resumeId: "r1", userId: "u1" }, makeEnv());

    expect(repoMocks.updateResumeStatus).toHaveBeenCalledWith(
      "r1",
      expect.objectContaining({ status: "failed", errorMessage: "pdf-password-protected" }),
    );
  });

  it("LLM transient error re-throws for queue retry", async () => {
    repoMocks.getResumeById.mockResolvedValueOnce(parsingRow());
    mockedDownload.mockResolvedValue(r2Object() as never);
    mockedExtract.mockResolvedValue("text");
    mockedStructure.mockRejectedValue(new LlmTransientError("5xx"));

    await expect(
      handleParseResume({ resumeId: "r1", userId: "u1" }, makeEnv()),
    ).rejects.toBeInstanceOf(LlmTransientError);

    expect(repoMocks.updateResumeStatus).not.toHaveBeenCalledWith(
      "r1",
      expect.objectContaining({ status: "failed" }),
    );
  });

  it("LLM terminal error marks failed", async () => {
    repoMocks.getResumeById.mockResolvedValueOnce(parsingRow());
    mockedDownload.mockResolvedValue(r2Object() as never);
    mockedExtract.mockResolvedValue("text");
    mockedStructure.mockRejectedValue(new LlmStructureError("nope"));

    await handleParseResume({ resumeId: "r1", userId: "u1" }, makeEnv());

    expect(repoMocks.updateResumeStatus).toHaveBeenCalledWith(
      "r1",
      expect.objectContaining({ status: "failed" }),
    );
  });

  it("deleted mid-parse skips without writing sections", async () => {
    repoMocks.getResumeById
      .mockResolvedValueOnce(parsingRow())
      .mockResolvedValueOnce(null);
    mockedDownload.mockResolvedValue(r2Object() as never);
    mockedExtract.mockResolvedValue("text");
    mockedStructure.mockResolvedValue({ sections: [] });

    await handleParseResume({ resumeId: "r1", userId: "u1" }, makeEnv());

    expect(repoMocks.replaceResumeSections).not.toHaveBeenCalled();
  });

  it("non-parsing status skips immediately", async () => {
    repoMocks.getResumeById.mockResolvedValueOnce({
      ...parsingRow(),
      status: "failed",
    });

    await handleParseResume({ resumeId: "r1", userId: "u1" }, makeEnv());

    expect(mockedDownload).not.toHaveBeenCalled();
    expect(repoMocks.replaceResumeSections).not.toHaveBeenCalled();
  });
});
