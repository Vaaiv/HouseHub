CREATE TABLE chores (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  house_id    UUID NOT NULL REFERENCES houses (id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  -- If the assigned roommate deletes their account, the chore becomes unassigned.
  assigned_to UUID REFERENCES users (id) ON DELETE SET NULL,
  -- 0 = Sunday ... 6 = Saturday (same as JavaScript's getDay()).
  day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  done        BOOLEAN NOT NULL DEFAULT false,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- PostgreSQL does not index foreign keys automatically.
-- "All chores for my house" is the most common query, so we index house_id.
CREATE INDEX chores_house_id_idx ON chores (house_id);
