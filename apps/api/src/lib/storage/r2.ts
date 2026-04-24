export function resumeFileKey(userId: string, resumeId: string) {
  return `resumes/${userId}/${resumeId}.pdf`;
}

export async function uploadFile(
  bucket: R2Bucket,
  key: string,
  body: ArrayBuffer | ReadableStream,
  opts?: { contentType?: string },
) {
  await bucket.put(key, body, {
    httpMetadata: opts?.contentType ? { contentType: opts.contentType } : undefined,
  });
}

export async function downloadFile(bucket: R2Bucket, key: string) {
  const object = await bucket.get(key);
  if (!object) {
    return null;
  }
  return object;
}

export async function deleteFile(bucket: R2Bucket, key: string) {
  await bucket.delete(key);
}
