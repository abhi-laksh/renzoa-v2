import { extractText, getDocumentProxy } from "unpdf";

export interface PdfParseResult {
  text: string;
  pageCount: number;
}

export async function parsePdfBuffer(buffer: ArrayBuffer): Promise<PdfParseResult> {
  const pdf = await getDocumentProxy(new Uint8Array(buffer));
  const { text, totalPages } = await extractText(pdf, { mergePages: true });

  const cleaned = Array.isArray(text)
    ? text
        .join("\n")
        .replace(/\s{3,}/g, "\n")
        .trim()
    : String(text)
        .replace(/\s{3,}/g, "\n")
        .trim();

  return { text: cleaned, pageCount: totalPages };
}
