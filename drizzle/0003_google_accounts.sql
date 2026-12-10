CREATE TABLE gym_google_accounts (
  subject TEXT PRIMARY KEY NOT NULL,
  email_hash TEXT NOT NULL,
  email TEXT NOT NULL,
  revoked_at INTEGER
);
--> statement-breakpoint
CREATE INDEX gym_google_accounts_by_email
  ON gym_google_accounts (email, subject);
