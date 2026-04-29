CREATE TABLE IF NOT EXISTS `resumes` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL,
  `upload_id` text NOT NULL,
  `source` text NOT NULL,
  `parse_status` text NOT NULL DEFAULT 'complete',
  `data` text NOT NULL,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS `resumes_user_upload_unique` ON `resumes` (`user_id`, `upload_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `resumes_user_idx` ON `resumes` (`user_id`);
