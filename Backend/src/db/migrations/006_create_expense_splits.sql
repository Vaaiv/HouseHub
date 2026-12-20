-- Who owes what for each expense: one row per person per expense.
-- The service checks that the splits add up to the expense amount,
-- and saves the expense and its splits in one transaction.
CREATE TABLE expense_splits (
  expense_id   UUID NOT NULL REFERENCES expenses (id) ON DELETE CASCADE,
  user_id      UUID NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),

  -- One share per person per expense.
  PRIMARY KEY (expense_id, user_id)
);

-- For "what do I owe across all expenses?" (balances).
CREATE INDEX expense_splits_user_id_idx ON expense_splits (user_id);
