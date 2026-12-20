// Checks the request body against a zod schema BEFORE the controller runs.
// If it's wrong, the request stops here with a 400 and a list of problems.
// If it's right, req.body is replaced with the cleaned-up data
// (for example, with spaces trimmed off).
//
// Usage in a routes file:
//   router.post('/register', validateBody(registerSchema), authController.register)

import type { RequestHandler } from 'express'
import type { ZodType } from 'zod'
import { AppError } from './AppError'

export function validateBody(schema: ZodType): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body)

    if (!result.success) {
      // Turn zod's issues into a simple list: [{ field: 'email', message: '...' }]
      const problems = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }))
      throw new AppError(400, 'Invalid input', problems)
    }

    req.body = result.data
    next()
  }
}
