// Builds the Express app: middleware, routes, and error handling.
// It does NOT start listening. server.ts does that.
// Keeping them apart lets tests use the app without opening a real port.

import express from 'express'
import { errorHandler } from './common/errorHandler'
import { notFound } from './common/notFound'
import { checkDatabase } from './db/pool'
import { authRoutes } from './modules/auth/auth.routes'
import { housesRoutes } from './modules/houses/houses.routes'

export const app = express()

// Read JSON request bodies into req.body.
app.use(express.json())

// Is the API up, and can it reach the database?
// Hosting platforms call routes like this to check the app is alive.
app.get('/health', async (_req, res) => {
  const databaseIsUp = await checkDatabase()

  if (databaseIsUp) {
    res.status(200).json({ status: 'ok', database: 'connected' })
  } else {
    // 503 = "Service Unavailable": the API runs, but can't do its job.
    res.status(503).json({ status: 'error', database: 'unreachable' })
  }
})

// Feature modules get plugged in here, one at a time.
app.use('/api/auth', authRoutes)
app.use('/api/houses', housesRoutes)
// app.use('/api/members', memberRoutes)

// These two must come LAST: Express checks routes from top to bottom.
app.use(notFound)
app.use(errorHandler)
