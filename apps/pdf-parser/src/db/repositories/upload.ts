import { eq, and, inArray } from "drizzle-orm";
import type { DrizzleD1 } from "../client";
import { uploads } from "../schema";

export type UploadStatus = "pending" | "processing" | "parsed" | "failed";

// only 'parsed' is terminal — 'failed' allows retries for transient errors
const TERMINAL: UploadStatus[] = ["parsed"];

export class UploadRepository {
  constructor(private db: DrizzleD1) {}

  async updateStatus(uploadId: string, status: UploadStatus, errorMessage?: string): Promise<void> {
    const where =
      status === "processing"
        ? and(eq(uploads.id, uploadId), inArray(uploads.status, ["pending"]))
        : eq(uploads.id, uploadId);

    await this.db
      .update(uploads)
      .set({ status, errorMessage: errorMessage ?? null, updatedAt: Date.now() })
      .where(where);
  }

  async isTerminal(uploadId: string): Promise<boolean> {
    const row = await this.db.query.uploads.findFirst({ where: eq(uploads.id, uploadId) });
    return row ? TERMINAL.includes(row.status as UploadStatus) : false;
  }
}
