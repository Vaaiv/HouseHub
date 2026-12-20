import type { RequestHandler } from 'express'

// Runs when no route matched the URL.
export const notFound: RequestHandler = (req, res) => {
  res.status(404).json({ error: 'Route not found: ' + req.method + ' ' + req.originalUrl })
}
