export async function seedUpload(
  db: D1Database,
  uploadId: string,
  userId: string,
  r2Key: string,
  status = "pending",
): Promise<void> {
  await db
    .prepare(
      "INSERT INTO uploads (id, user_id, r2_key, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
    )
    .bind(uploadId, userId, r2Key, status, Date.now(), Date.now())
    .run();
}

export async function getUploadRow(
  db: D1Database,
  uploadId: string,
): Promise<{ status: string; error_message: string | null } | null> {
  return db
    .prepare("SELECT status, error_message FROM uploads WHERE id = ?")
    .bind(uploadId)
    .first<{ status: string; error_message: string | null }>();
}

export async function getResumeRow(
  db: D1Database,
  uploadId: string,
): Promise<{ json: string; parse_status: string } | null> {
  return db
    .prepare("SELECT json, parse_status FROM resumes WHERE upload_id = ?")
    .bind(uploadId)
    .first<{ json: string; parse_status: string }>();
}

export async function clearTables(db: D1Database): Promise<void> {
  await db.exec("DELETE FROM resumes; DELETE FROM uploads;");
}
