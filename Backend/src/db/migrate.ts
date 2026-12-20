// Runs the .sql files in db/migrations, in order, exactly once each.
// Usage: npm run migrate
//
// How it remembers what already ran: a table called schema_migrations
// stores the name of every file that has been applied.

import fs from 'node:fs'
import path from 'node:path'
import { pool } from './pool'

const MIGRATIONS_FOLDER = path.join(__dirname, 'migrations')

async function migrate() {
  // 1. Make sure the "which files already ran" table exists.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      filename   TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `)

  // 2. Find out which files already ran.
  const result = await pool.query<{ filename: string }>('SELECT filename FROM schema_migrations')
  const alreadyRun = result.rows.map((row) => row.filename)

  // 3. List the .sql files. sort() puts 001 before 002, and so on.
  const files = fs
    .readdirSync(MIGRATIONS_FOLDER)
    .filter((file) => file.endsWith('.sql'))
    .sort()

  // 4. Run each new file inside a transaction:
  //    either the whole file works and is recorded, or nothing changes.
  for (const file of files) {
    if (alreadyRun.includes(file)) {
      console.log('  skip  ' + file + ' (already applied)')
      continue
    }

    const sql = fs.readFileSync(path.join(MIGRATIONS_FOLDER, file), 'utf8')
    const client = await pool.connect()

    try {
      await client.query('BEGIN')
      await client.query(sql)
      await client.query('INSERT INTO schema_migrations (filename) VALUES ($1)', [file])
      await client.query('COMMIT')
      console.log('  ✔ ran ' + file)
    } catch (error) {
      await client.query('ROLLBACK')
      console.error('  ✖ failed ' + file)
      throw error
    } finally {
      // Always give the connection back to the pool.
      client.release()
    }
  }
}

migrate()
  .then(() => console.log('Migrations complete.'))
  .catch((error) => {
    console.error('Migration error:', error.message)
    process.exitCode = 1
  })
  .finally(() => pool.end())
