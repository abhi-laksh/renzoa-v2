import { extractText } from "unpdf";

export async function extractPdfText(buffer: ArrayBuffer): Promise<string> {
  const uint8 = new Uint8Array(buffer);
  const { text } = await extractText(uint8, { mergePages: true });
  return text.trim();
}
