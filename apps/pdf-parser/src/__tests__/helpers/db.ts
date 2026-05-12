export async function seedUpload(
  db: D1Database,
  uploadId: string,
  userId: string,
  fileKey: string,
  status = "queued",
): Promise<void> {
  // Ensure the FK target exists (uploads.user_id → users.id ON DELETE CASCADE)
  await db
    .prepare(
      "INSERT OR IGNORE INTO users (id, google_sub, email, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
    )
    .bind(userId, `sub-${userId}`, `${userId}@test.local`, Date.now(), Date.now())
    .run();

  await db
    .prepare(
      "INSERT INTO uploads (id, user_id, file_key, file_name, file_size_bytes, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .bind(uploadId, userId, fileKey, "resume.pdf", 1024, status, Date.now(), Date.now())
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
  await db.exec("DELETE FROM resumes; DELETE FROM uploads; DELETE FROM users;");
}
