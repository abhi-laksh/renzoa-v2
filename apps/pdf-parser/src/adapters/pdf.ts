import { extractText } from "unpdf";
import { PermanentError } from "../pipeline/errors";

export interface PdfAdapter {
  extractText(bytes: ArrayBuffer): Promise<string>;
}

export function createPdfAdapter(): PdfAdapter {
  return {
    async extractText(bytes) {
      const { text } = await extractText(new Uint8Array(bytes), { mergePages: true });
      const trimmed = text.trim();
      if (!trimmed) throw new PermanentError("PDF contains no extractable text (scanned or empty)");
      return trimmed;
    },
  };
}
