-- One row per account.
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  -- Stored in lowercase, so Alex@x.com and alex@x.com are the same account.
  email         TEXT NOT NULL UNIQUE CHECK (email = lower(email)),
  -- A bcrypt hash, never the real password.
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
