import { PermanentError } from "../pipeline/errors";

export interface R2Adapter {
  getUpload(r2Key: string): Promise<ArrayBuffer>;
}

export function createR2Adapter(r2: R2Bucket): R2Adapter {
  return {
    async getUpload(r2Key) {
      const obj = await r2.get(r2Key);
      if (!obj) throw new PermanentError(`R2 object not found: ${r2Key}`);
      return obj.arrayBuffer();
    },
  };
}
