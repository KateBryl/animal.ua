CREATE TABLE IF NOT EXISTS pending_signups (
  email text PRIMARY KEY,
  full_name text NOT NULL DEFAULT '',
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS pending_signups_expires_at_idx
  ON pending_signups(expires_at);
