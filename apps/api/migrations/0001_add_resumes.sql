CREATE TABLE `resume` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`title` text NOT NULL,
	`status` text NOT NULL,
	`sourceType` text NOT NULL,
	`originalFileKey` text,
	`originalFileName` text,
	`rawText` text,
	`errorMessage` text,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `resume_section` (
	`id` text PRIMARY KEY NOT NULL,
	`resumeId` text NOT NULL,
	`type` text NOT NULL,
	`order` integer NOT NULL,
	`data` text NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`resumeId`) REFERENCES `resume`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `resume_userId_idx` ON `resume` (`userId`);
--> statement-breakpoint
CREATE INDEX `resume_section_resumeId_idx` ON `resume_section` (`resumeId`);
