-- Who lives in which house. A "join table" between users and houses,
-- with its own data: role, avatar color, and when they joined.
CREATE TABLE house_members (
  house_id     UUID NOT NULL REFERENCES houses (id) ON DELETE CASCADE,
  user_id      UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  role         TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'member')),
  avatar_color TEXT NOT NULL,
  -- Also used as the order for the weekly chore rotation.
  joined_at    TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- A person can't be in the same house twice.
  PRIMARY KEY (house_id, user_id),
  -- One house per user (for now). Remove this line to allow several houses.
  UNIQUE (user_id)
);
