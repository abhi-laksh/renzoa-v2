import { extractText, getDocumentProxy } from "unpdf";

export interface PdfParseResult {
  text: string;
  pageCount: number;
}

export async function parsePdf(buffer: ArrayBuffer): Promise<PdfParseResult> {
  const pdf = await getDocumentProxy(new Uint8Array(buffer));
  const { text, totalPages } = await extractText(pdf, { mergePages: true });

  const textContent = Array.isArray(text) ? (text as string[]).join("\n") : String(text);

  return {
    text: textContent,
    pageCount: totalPages,
  };
}
