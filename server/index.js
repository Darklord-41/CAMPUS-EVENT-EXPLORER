import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import { CLIENT_ORIGIN, PORT } from './config.js'
import { seedDatabase } from './seed.js'
import authRoutes from './routes/auth.js'
import eventsRoutes from './routes/events.js'
import bookmarksRoutes from './routes/bookmarks.js'

const app = express()

app.use(
  cors({
    origin: CLIENT_ORIGIN,
    credentials: true,
  }),
)
app.use(express.json())
app.use(cookieParser())

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/auth', authRoutes)
app.use('/api/events', eventsRoutes)
app.use('/api/bookmarks', bookmarksRoutes)

// Fallback for unknown API routes
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found' })
})

// Error handler
app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err)
  res.status(500).json({ error: 'Internal server error' })
})

// Ensure demo users and initial events exist on startup
seedDatabase()

app.listen(PORT, () => {
  console.log(`Campus Event Explorer API listening on http://localhost:${PORT}`)
})
