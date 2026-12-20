// Reads settings from the .env file and checks them once, when the server starts.
// If something is missing or wrong, we stop right away with a clear message
// ("fail fast") instead of crashing later in the middle of a request.

import dotenv from 'dotenv'
import { z } from 'zod'

// Copy the values from .env into process.env.
dotenv.config({ quiet: true })

// The settings we expect, and what type each one must be.
const envSchema = z.object({
  // .env values are always text, so z.coerce turns "4000" into the number 4000.
  PORT: z.coerce.number().int().positive().default(4000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required, e.g. postgres://user:pass@localhost:5432/househub'),
  // The secret that signs login tokens. Short secrets can be guessed, so we require 32+ characters.
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters long'),
  // How long a token stays valid, like "7d" (7 days) or "12h".
  JWT_EXPIRES_IN: z.string().default('7d'),
})

const result = envSchema.safeParse(process.env)

if (!result.success) {
  console.error('❌ Invalid settings in .env:')
  console.error(z.prettifyError(result.error))
  process.exit(1)
}

// The rest of the app imports `config` instead of reading process.env directly,
// so every value is checked and has the right type.
export const config = result.data
