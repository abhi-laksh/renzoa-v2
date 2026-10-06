import { and, eq } from "drizzle-orm";
import type { DrizzleD1 } from "../../db/client";
import { uploads, type UploadRow } from "../../db/schema";
import type { UploadStatus } from "./schema";

export interface InsertUploadInput {
  id: string;
  userId: string;
  fileKey: string;
  fileName: string;
  fileSizeBytes: number;
  status: UploadStatus;
}

export class UploadRepository {
  constructor(private db: DrizzleD1) {}

  async insertUpload(row: InsertUploadInput): Promise<void> {
    const now = new Date();
    await this.db.insert(uploads).values({
      id: row.id,
      userId: row.userId,
      fileKey: row.fileKey,
      fileName: row.fileName,
      fileSizeBytes: row.fileSizeBytes,
      status: row.status,
      createdAt: now,
      updatedAt: now,
    });
  }

  async updateUploadStatus(id: string, status: UploadStatus): Promise<void> {
    await this.db
      .update(uploads)
      .set({ status, updatedAt: new Date() })
      .where(eq(uploads.id, id));
  }

  async findById(id: string): Promise<UploadRow | null> {
    const rows = await this.db
      .select()
      .from(uploads)
      .where(eq(uploads.id, id))
      .limit(1);
    return rows[0] ?? null;
  }

  async findByIdForUser(id: string, userId: string): Promise<UploadRow | null> {
    const rows = await this.db
      .select()
      .from(uploads)
      .where(and(eq(uploads.id, id), eq(uploads.userId, userId)))
      .limit(1);
    return rows[0] ?? null;
  }
}
