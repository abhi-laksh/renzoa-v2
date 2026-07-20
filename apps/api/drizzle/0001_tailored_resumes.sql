CREATE TABLE `tailored_resumes` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`source_resume_id` text NOT NULL,
	`job_id` text NOT NULL,
	`strategy` text NOT NULL,
	`json` text NOT NULL,
	`parse_status` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`source_resume_id`) REFERENCES `resumes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`job_id`) REFERENCES `jobs`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `tailored_resumes_user_idx` ON `tailored_resumes` (`user_id`);--> statement-breakpoint
CREATE INDEX `tailored_resumes_source_idx` ON `tailored_resumes` (`source_resume_id`);--> statement-breakpoint
CREATE INDEX `tailored_resumes_job_idx` ON `tailored_resumes` (`job_id`);
