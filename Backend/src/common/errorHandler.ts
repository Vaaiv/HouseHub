// The ONE place where errors become HTTP responses.
//
// Express knows this is an error handler because it has 4 parameters
// (error, req, res, next). In Express 5, if an async route throws,
// the error is sent here automatically.

import type { ErrorRequestHandler } from 'express'
import { AppError } from './AppError'

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  // 1. Errors we expected and created on purpose.
  if (error instanceof AppError) {
    res.status(error.statusCode).json({ error: error.message, details: error.details })
    return
  }

  // 2. The request body was not valid JSON (thrown by express.json()).
  if (error.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Request body is not valid JSON.' })
    return
  }

  // 3. Anything else is a bug or an outage. Log the details for us,
  //    but don't show internals (SQL, stack traces) to the client.
  console.error(error)
  res.status(500).json({ error: 'Something went wrong on our side.' })
}
