-- One row per shared cost.
CREATE TABLE expenses (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  house_id     UUID NOT NULL REFERENCES houses (id) ON DELETE CASCADE,
  description  TEXT NOT NULL,
  -- Money is stored in whole cents (1250 = $12.50) so the math is always exact.
  amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
  -- RESTRICT: you can't delete a user who has money history.
  paid_by      UUID NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX expenses_house_id_idx ON expenses (house_id);
