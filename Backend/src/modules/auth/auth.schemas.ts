// What a valid register / login request body looks like.
// validateBody() checks requests against these before the controller runs.

import { z } from 'zod'

// The { error: ... } message is shown when the field is missing or isn't text at all.

// Trim spaces and lowercase first, THEN check it's an email.
// .pipe() means "pass the cleaned text on to the next check".
const emailField = z
  .string({ error: 'Please enter your email.' })
  .trim()
  .toLowerCase()
  .pipe(z.email('Please enter a valid email.'))

export const registerSchema = z.object({
  name: z.string({ error: 'Please enter your name.' }).trim().min(1, 'Please enter your name.').max(50, 'Name is too long.'),
  email: emailField,
  // bcrypt only uses the first 72 bytes of a password, so we cap it there.
  password: z
    .string({ error: 'Please enter a password.' })
    .min(8, 'Password must be at least 8 characters.')
    .max(72, 'Password is too long.'),
})

export const loginSchema = z.object({
  email: emailField,
  password: z.string({ error: 'Please enter your password.' }).min(1, 'Please enter your password.'),
})

// TypeScript types created from the schemas, so they can never get out of sync.
export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
