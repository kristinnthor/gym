CREATE TABLE gym_google_login (
  state_hash TEXT PRIMARY KEY,
  nonce TEXT NOT NULL,
  verifier TEXT NOT NULL,
  expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE gym_google_sessions (
  token_hash TEXT PRIMARY KEY,
  subject TEXT NOT NULL,
  email_hash TEXT NOT NULL,
  expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE gym_google_invites (
  email_hash TEXT PRIMARY KEY,
  email TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE gym_owner_profile (
  email_hash TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL
);
