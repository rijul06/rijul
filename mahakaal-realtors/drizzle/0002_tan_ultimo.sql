CREATE TABLE `submission_limits` (
	`bucket` text PRIMARY KEY NOT NULL,
	`expires` integer NOT NULL,
	`hits` integer NOT NULL
);
