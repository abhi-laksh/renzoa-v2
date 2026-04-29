CREATE TABLE IF NOT EXISTS `resumes` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL,
  `source` text NOT NULL,
  `content` text NOT NULL,
  `created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `resumes_user_idx` ON `resumes` (`user_id`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `jobs` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL,
  `title` text NOT NULL,
  `company` text,
  `description` text NOT NULL,
  `created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `jobs_user_idx` ON `jobs` (`user_id`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `qa_sets` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL,
  `resume_id` text NOT NULL,
  `job_id` text NOT NULL,
  `strategy` text NOT NULL,
  `items` text NOT NULL,
  `created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `qa_sets_user_idx` ON `qa_sets` (`user_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `qa_sets_pair_idx` ON `qa_sets` (`resume_id`, `job_id`);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `topic_sets` (
  `id` text PRIMARY KEY NOT NULL,
  `user_id` text NOT NULL,
  `resume_id` text NOT NULL,
  `job_id` text NOT NULL,
  `strategy` text NOT NULL,
  `topics` text NOT NULL,
  `created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `topic_sets_user_idx` ON `topic_sets` (`user_id`);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `topic_sets_pair_idx` ON `topic_sets` (`resume_id`, `job_id`);
