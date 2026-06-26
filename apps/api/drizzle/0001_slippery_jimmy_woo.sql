CREATE TABLE `job_artifacts` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`job_id` text NOT NULL,
	`kind` text NOT NULL,
	`artifact_id` text NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`job_id`) REFERENCES `jobs`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `job_artifacts_job_idx` ON `job_artifacts` (`job_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `job_artifacts_unique` ON `job_artifacts` (`job_id`,`kind`,`artifact_id`);