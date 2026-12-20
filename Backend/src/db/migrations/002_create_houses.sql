-- One row per shared apartment.
CREATE TABLE houses (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL,
  -- The 6-character code roommates type in to join. UNIQUE: one code, one house.
  join_code  CHAR(6) NOT NULL UNIQUE,
  created_by UUID NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
