CREATE TABLE `resumes` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`title` text NOT NULL,
	`status` text NOT NULL,
	`sourceType` text NOT NULL,
	`originalFileKey` text,
	`originalFileName` text,
	`rawText` text,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `resumes_userId_idx` ON `resumes` (`userId`);
--> statement-breakpoint
CREATE INDEX `resumes_status_idx` ON `resumes` (`status`);
--> statement-breakpoint
CREATE TABLE `resume_sections` (
	`id` text PRIMARY KEY NOT NULL,
	`resumeId` text NOT NULL,
	`type` text NOT NULL,
	`order` integer NOT NULL,
	`data` text NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`resumeId`) REFERENCES `resumes`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `resume_sections_resumeId_idx` ON `resume_sections` (`resumeId`);
