// Helpers for reading PostgreSQL errors.
// PostgreSQL gives every error a 5-character code. The full list:
// https://www.postgresql.org/docs/current/errcodes-appendix.html

// 23505 = unique_violation: we tried to insert a value that must be unique
// but already exists (for example, an email that's already registered).
export function isUniqueViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === '23505'
}

// Which rule was broken? PostgreSQL names each constraint automatically:
// <table>_<column>_key, for example "houses_join_code_key".
// Lets us tell "that join code is taken" apart from "you're already in a house".
export function violatedConstraint(error: unknown): string | null {
  if (typeof error === 'object' && error !== null && 'constraint' in error && typeof error.constraint === 'string') {
    return error.constraint
  }
  return null
}
