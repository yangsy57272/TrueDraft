CREATE TABLE `writing_material` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`kind` text NOT NULL,
	`encrypted_content` text NOT NULL,
	`retrieval_allowed` integer DEFAULT false NOT NULL,
	`fingerprint` text,
	`created_at` integer DEFAULT (cast(unixepoch('subsec') * 1000 as integer)) NOT NULL,
	`updated_at` integer DEFAULT (cast(unixepoch('subsec') * 1000 as integer)) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `writing_material_user_idx` ON `writing_material` (`user_id`,`kind`);--> statement-breakpoint
CREATE UNIQUE INDEX `writing_material_fingerprint_uq` ON `writing_material` (`user_id`,`fingerprint`);