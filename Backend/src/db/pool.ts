// The connection to PostgreSQL.
//
// A "pool" keeps a few database connections open and lends one to each query.
// Opening a new connection for every request would be slow, so we reuse them.

import { Pool } from 'pg'
import { config } from '../config'

export const pool = new Pool({
  connectionString: config.DATABASE_URL,
})

// If a connection that is sitting idle in the pool breaks (for example, the
// database restarts), log it instead of letting it crash the whole server.
pool.on('error', (error) => {
  console.error('Unexpected database error:', error.message)
})

// Used by GET /health: can we reach the database right now?
export async function checkDatabase(): Promise<boolean> {
  try {
    await pool.query('SELECT 1')
    return true
  } catch {
    return false
  }
}
