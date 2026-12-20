// REPOSITORY: all the SQL for users. Nothing else in the auth module talks to the database.
//
// $1, $2, $3 are "parameters". pg sends the values separately from the SQL text,
// so a value like  ' OR 1=1 --  is treated as plain text, never as SQL.
// This is what prevents SQL injection. Never glue user input into a SQL string.

import { pool } from '../../db/pool'

// A user as the rest of the app sees it (camelCase, like the frontend).
export type UserRecord = {
  id: string
  name: string
  email: string
  passwordHash: string
  houseId: string | null // null until they create or join a house
}

// A row exactly as PostgreSQL returns it (snake_case column names).
type UserRow = {
  id: string
  name: string
  email: string
  password_hash: string
  house_id: string | null
}

function toUserRecord(row: UserRow): UserRecord {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    houseId: row.house_id,
  }
}

// LEFT JOIN: give us the user even if they have no house_members row yet
// (house_id is then NULL). A plain JOIN would drop users with no house.
const SELECT_USER = `
  SELECT u.id, u.name, u.email, u.password_hash, hm.house_id
  FROM users u
  LEFT JOIN house_members hm ON hm.user_id = u.id
`

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const result = await pool.query<UserRow>(SELECT_USER + ' WHERE u.email = $1', [email])
  if (result.rows.length === 0) {
    return null
  }
  return toUserRecord(result.rows[0])
}

export async function findUserById(userId: string): Promise<UserRecord | null> {
  const result = await pool.query<UserRow>(SELECT_USER + ' WHERE u.id = $1', [userId])
  if (result.rows.length === 0) {
    return null
  }
  return toUserRecord(result.rows[0])
}

// RETURNING sends back the new row, so we get the id PostgreSQL generated.
// If the email is taken, PostgreSQL throws a unique-violation error (code 23505).
export async function createUser(name: string, email: string, passwordHash: string): Promise<UserRecord> {
  const result = await pool.query<UserRow>(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, name, email, password_hash, NULL AS house_id`,
    [name, email, passwordHash],
  )
  return toUserRecord(result.rows[0])
}
