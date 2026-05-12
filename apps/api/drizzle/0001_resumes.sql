CREATE TABLE IF NOT EXISTS `resumes` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL,
  `upload_id` text NOT NULL,
  `json` text NOT NULL,
  `parse_status` text NOT NULL,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `resumes_upload_id_unique` ON `resumes` (`upload_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `resumes_user_id_idx` ON `resumes` (`user_id`);
