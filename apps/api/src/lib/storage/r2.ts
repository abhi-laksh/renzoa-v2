export interface R2Storage {
  upload(key: string, body: ArrayBuffer, contentType: string): Promise<void>;
  download(key: string): Promise<ArrayBuffer | null>;
  delete(key: string): Promise<void>;
}

export function createR2Storage(bucket: R2Bucket): R2Storage {
  return {
    async upload(key, body, contentType) {
      await bucket.put(key, body, {
        httpMetadata: { contentType },
      });
    },

    async download(key) {
      const object = await bucket.get(key);
      if (!object) {
        return null;
      }
      return object.arrayBuffer();
    },

    async delete(key) {
      await bucket.delete(key);
    },
  };
}
