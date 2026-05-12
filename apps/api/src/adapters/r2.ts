export function uploadFileKey(userId: string, uploadId: string): string {
  return `uploads/${userId}/${uploadId}.pdf`;
}

export async function uploadFile(
  bucket: R2Bucket,
  key: string,
  body: ArrayBuffer | ReadableStream,
  opts?: { contentType?: string },
): Promise<void> {
  await bucket.put(key, body, {
    httpMetadata: opts?.contentType
      ? { contentType: opts.contentType }
      : undefined,
  });
}

export async function downloadFile(
  bucket: R2Bucket,
  key: string,
): Promise<R2ObjectBody | null> {
  const object = await bucket.get(key);
  return object ?? null;
}

export async function deleteFile(bucket: R2Bucket, key: string): Promise<void> {
  await bucket.delete(key);
}
