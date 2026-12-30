CREATE TABLE `lab_entries` (
	`owner` text NOT NULL,
	`id` text NOT NULL,
	`version` integer NOT NULL,
	`body` text NOT NULL,
	`updated` text NOT NULL,
	PRIMARY KEY(`owner`, `id`, `version`)
);
