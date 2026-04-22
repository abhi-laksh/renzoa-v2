CREATE TABLE `resume` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`title` text NOT NULL,
	`status` text DEFAULT 'uploading' NOT NULL,
	`source_type` text DEFAULT 'upload' NOT NULL,
	`original_file_key` text,
	`original_file_name` text,
	`raw_text` text,
	`error_message` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `resume_section` (
	`id` text PRIMARY KEY NOT NULL,
	`resume_id` text NOT NULL,
	`type` text NOT NULL,
	`order` integer NOT NULL,
	`data` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`resume_id`) REFERENCES `resume`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `resume_user_id_idx` ON `resume` (`user_id`);
--> statement-breakpoint
CREATE INDEX `resume_section_resume_id_idx` ON `resume_section` (`resume_id`);
