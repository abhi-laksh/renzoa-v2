export interface R2UploadResult {
  key: string;
  size: number;
}

export async function uploadToR2(
  bucket: R2Bucket,
  key: string,
  data: ArrayBuffer | Blob,
  contentType: string,
): Promise<R2UploadResult> {
  const body = data instanceof Blob ? await data.arrayBuffer() : data;
  await bucket.put(key, body, {
    httpMetadata: { contentType },
  });
  return { key, size: body.byteLength };
}

export async function downloadFromR2(bucket: R2Bucket, key: string): Promise<R2ObjectBody | null> {
  return bucket.get(key);
}

export async function deleteFromR2(bucket: R2Bucket, key: string): Promise<void> {
  await bucket.delete(key);
}
