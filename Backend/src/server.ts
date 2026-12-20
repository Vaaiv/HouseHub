// The starting point: start the app listening on a port.

import { app } from './app'
import { config } from './config'
import { pool } from './db/pool'

const server = app.listen(config.PORT, () => {
  console.log('HouseHub API running on http://localhost:' + config.PORT)
  console.log('Health check: http://localhost:' + config.PORT + '/health')
})

// "Graceful shutdown": when you press Ctrl+C (or a host stops the app),
// stop taking new requests, let current ones finish, then close the database pool.
function shutDown() {
  console.log('Shutting down...')
  server.close(() => {
    pool.end().then(() => process.exit(0))
  })
}

process.on('SIGINT', shutDown) // Ctrl+C
process.on('SIGTERM', shutDown) // sent by hosting platforms
