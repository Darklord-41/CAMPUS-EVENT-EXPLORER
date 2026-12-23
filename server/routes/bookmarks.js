import { Router } from 'express'
import { db } from '../db.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

// All bookmark routes require an authenticated student account
router.use(requireAuth, requireRole('student'))

router.get('/', (req, res) => {
  const rows = db
    .prepare('SELECT event_id FROM bookmarks WHERE user_id = ? ORDER BY created_at DESC')
    .all(req.user.id)

  return res.json({ eventIds: rows.map((row) => row.event_id) })
})

router.post('/:eventId', (req, res) => {
  const eventId = Number(req.params.eventId)
  if (!Number.isInteger(eventId) || eventId <= 0) {
    return res.status(400).json({ error: 'Invalid event id' })
  }

  const event = db.prepare('SELECT id FROM events WHERE id = ?').get(eventId)
  if (!event) {
    return res.status(404).json({ error: 'Event not found' })
  }

  db.prepare(
    'INSERT OR IGNORE INTO bookmarks (user_id, event_id) VALUES (?, ?)',
  ).run(req.user.id, eventId)

  return res.status(201).json({ eventId })
})

router.delete('/:eventId', (req, res) => {
  const eventId = Number(req.params.eventId)
  if (!Number.isInteger(eventId) || eventId <= 0) {
    return res.status(400).json({ error: 'Invalid event id' })
  }

  db.prepare('DELETE FROM bookmarks WHERE user_id = ? AND event_id = ?').run(
    req.user.id,
    eventId,
  )

  return res.status(204).end()
})

export default router
