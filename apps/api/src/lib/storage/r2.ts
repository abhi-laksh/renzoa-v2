import type { AppEnv } from "../../common/types";

export async function uploadToR2(
  bucket: AppEnv["Bindings"]["FILES"],
  key: string,
  data: ArrayBuffer,
  contentType: string,
): Promise<void> {
  await bucket.put(key, data, {
    httpMetadata: { contentType },
  });
}

export async function downloadFromR2(
  bucket: AppEnv["Bindings"]["FILES"],
  key: string,
): Promise<ArrayBuffer | null> {
  const object = await bucket.get(key);

  if (!object) {
    return null;
  }

  return object.arrayBuffer();
}

export async function deleteFromR2(
  bucket: AppEnv["Bindings"]["FILES"],
  key: string,
): Promise<void> {
  await bucket.delete(key);
}
