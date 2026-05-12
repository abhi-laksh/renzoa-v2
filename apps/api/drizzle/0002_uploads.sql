CREATE TABLE IF NOT EXISTS `uploads` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL,
  `file_key` text NOT NULL,
  `file_name` text NOT NULL,
  `file_size_bytes` integer NOT NULL,
  `status` text NOT NULL,
  `error_message` text,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  CONSTRAINT `uploads_status_check` CHECK (`status` IN ('queued','processing','parsed','failed','failed_to_enqueue'))
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `uploads_user_id_idx` ON `uploads` (`user_id`);
