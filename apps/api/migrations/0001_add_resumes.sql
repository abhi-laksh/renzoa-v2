CREATE TABLE `resumes` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`title` text NOT NULL,
	`status` text NOT NULL,
	`source_type` text NOT NULL,
	`original_file_key` text,
	`original_file_name` text,
	`raw_text` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `resume_sections` (
	`id` text PRIMARY KEY NOT NULL,
	`resume_id` text NOT NULL,
	`type` text NOT NULL,
	`order` integer NOT NULL,
	`data` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`resume_id`) REFERENCES `resumes`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `resumes_user_id_idx` ON `resumes` (`user_id`);
--> statement-breakpoint
CREATE INDEX `resumes_status_idx` ON `resumes` (`status`);
--> statement-breakpoint
CREATE INDEX `resume_sections_resume_id_idx` ON `resume_sections` (`resume_id`);
