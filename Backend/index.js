// Loads the values from .env. This must be the first import.
import 'dotenv/config'
import express from 'express'

const app = express()
const PORT = 5000

// A quick way to check that the server is running.
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

// 'localhost' means only this computer can reach the server.
app.listen(PORT, 'localhost', (error) => {
  if (error) {
    console.error('Server could not start:', error.message)
    process.exit(1)
  }
  console.log('Server running on http://localhost:' + PORT)
})
