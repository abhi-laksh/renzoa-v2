export interface R2UploadResult {
  key: string;
  size: number;
}

export async function uploadToR2(
  bucket: R2Bucket,
  key: string,
  data: ArrayBuffer | ReadableStream,
  contentType: string,
): Promise<R2UploadResult> {
  const object = await bucket.put(key, data, {
    httpMetadata: { contentType },
  });

  return {
    key,
    size: object.size,
  };
}

export async function downloadFromR2(
  bucket: R2Bucket,
  key: string,
): Promise<R2ObjectBody | null> {
  return bucket.get(key);
}

export async function deleteFromR2(bucket: R2Bucket, key: string): Promise<void> {
  await bucket.delete(key);
}
