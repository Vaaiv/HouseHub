// Middleware for routes that need you to be logged in.
//
// It reads the "Authorization: Bearer <token>" header, checks the token,
// and puts the user id on req.userId. Without a valid token, the request
// stops here with 401 Unauthorized and never reaches the controller.
//
// Usage in a routes file:
//   router.get('/me', requireAuth, authController.me)

import type { Request, RequestHandler } from 'express'
import { AppError } from './AppError'
import { verifyToken } from './jwt'

export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization // e.g. "Bearer eyJhbGciOi..."

  if (!header || !header.startsWith('Bearer ')) {
    throw new AppError(401, 'Please log in first.')
  }

  const token = header.slice('Bearer '.length)
  const userId = verifyToken(token)

  if (!userId) {
    throw new AppError(401, 'Your login is invalid or has expired. Please log in again.')
  }

  req.userId = userId
  next()
}

// For controllers on protected routes: gives back the user id as a plain string.
// requireAuth already ran, so it's always there. This just keeps TypeScript happy.
export function getUserId(req: Request): string {
  if (!req.userId) {
    throw new AppError(401, 'Please log in first.')
  }
  return req.userId
}
