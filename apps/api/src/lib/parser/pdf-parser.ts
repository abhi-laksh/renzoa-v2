export class PdfEmptyError extends Error {
  constructor(message = "PDF appears to be empty.") {
    super(message);
    this.name = "PdfEmptyError";
  }
}

export class PdfPasswordProtectedError extends Error {
  constructor(
    message = "PDF is password-protected. Please remove the password and re-upload.",
  ) {
    super(message);
    this.name = "PdfPasswordProtectedError";
  }
}

export class PdfCorruptError extends Error {
  constructor(message = "PDF could not be parsed.") {
    super(message);
    this.name = "PdfCorruptError";
  }
}

function isPasswordError(err: unknown) {
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return (
    msg.includes("password") ||
    msg.includes("encrypted") ||
    msg.includes("no password given")
  );
}

export async function extractText(buffer: ArrayBuffer): Promise<string> {
  let pdfParse: (data: Buffer) => Promise<{ text: string }>;
  try {
    const mod = (await import("pdf-parse")) as unknown as {
      default: (data: Buffer) => Promise<{ text: string }>;
    };
    pdfParse = mod.default;
  } catch (err) {
    throw new PdfCorruptError(
      err instanceof Error ? err.message : "Failed to load PDF parser.",
    );
  }

  let result: { text: string };
  try {
    result = await pdfParse(Buffer.from(buffer));
  } catch (err) {
    if (isPasswordError(err)) {
      throw new PdfPasswordProtectedError();
    }
    throw new PdfCorruptError(
      err instanceof Error ? err.message : "Failed to parse PDF.",
    );
  }

  const text = (result.text ?? "").trim();
  if (!text) {
    throw new PdfEmptyError(
      "Could not extract text. Please upload a text-based PDF.",
    );
  }

  return text;
}
