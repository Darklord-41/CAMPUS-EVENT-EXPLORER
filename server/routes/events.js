import { Router } from 'express'
import { ALLOWED_CATEGORIES } from '../config.js'
import { db, toEventDto } from '../db.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

const BASE_EVENT_SELECT = `
  SELECT e.*, u.name AS organizer_name
  FROM events e
  JOIN users u ON u.id = e.organizer_id
`

function validateEventInput(body) {
  const title = typeof body?.title === 'string' ? body.title.trim() : ''
  const category = typeof body?.category === 'string' ? body.category.trim() : ''
  const date = typeof body?.date === 'string' ? body.date.trim() : ''
  const time = typeof body?.time === 'string' ? body.time.trim() : ''
  const venue = typeof body?.venue === 'string' ? body.venue.trim() : ''
  const description =
    typeof body?.description === 'string' ? body.description.trim() : ''

  if (!title || title.length < 3) {
    return { error: 'Title must be at least 3 characters' }
  }
  if (!ALLOWED_CATEGORIES.includes(category)) {
    return {
      error: `Category must be one of: ${ALLOWED_CATEGORIES.join(', ')}`,
    }
  }
  if (!date) return { error: 'Date is required' }
  if (!time) return { error: 'Time is required' }
  if (!venue) return { error: 'Venue is required' }
  if (!description || description.length < 10) {
    return { error: 'Description must be at least 10 characters' }
  }

  return { data: { title, category, date, time, venue, description } }
}

// Public: list all events (supports optional ?category= and ?search=)
router.get('/', (req, res) => {
  const category =
    typeof req.query.category === 'string' ? req.query.category.trim() : ''
  const search =
    typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : ''

  const conditions = []
  const params = []

  if (category && category !== 'All') {
    conditions.push('e.category = ?')
    params.push(category)
  }

  if (search) {
    conditions.push(
      '(LOWER(e.title) LIKE ? OR LOWER(e.category) LIKE ? OR LOWER(e.venue) LIKE ?)',
    )
    const pattern = `%${search}%`
    params.push(pattern, pattern, pattern)
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
  const rows = db
    .prepare(`${BASE_EVENT_SELECT} ${whereClause} ORDER BY e.id DESC`)
    .all(...params)

  return res.json({ events: rows.map(toEventDto) })
})

// Organizer only: list events posted by the authenticated organizer
// Must be defined BEFORE '/:id' so 'mine' is not parsed as an id
router.get('/mine', requireAuth, requireRole('organizer'), (req, res) => {
  const rows = db
    .prepare(`${BASE_EVENT_SELECT} WHERE e.organizer_id = ? ORDER BY e.id DESC`)
    .all(req.user.id)

  return res.json({ events: rows.map(toEventDto) })
})

// Public: get a single event by id
router.get('/:id', (req, res) => {
  const eventId = Number(req.params.id)
  if (!Number.isInteger(eventId) || eventId <= 0) {
    return res.status(400).json({ error: 'Invalid event id' })
  }

  const row = db.prepare(`${BASE_EVENT_SELECT} WHERE e.id = ?`).get(eventId)
  if (!row) {
    return res.status(404).json({ error: 'Event not found' })
  }

  return res.json({ event: toEventDto(row) })
})

// Organizer only: create a new event
router.post('/', requireAuth, requireRole('organizer'), (req, res) => {
  const { error, data } = validateEventInput(req.body)
  if (error) {
    return res.status(400).json({ error })
  }

  const result = db
    .prepare(
      `INSERT INTO events (title, category, date, time, venue, description, organizer_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      data.title,
      data.category,
      data.date,
      data.time,
      data.venue,
      data.description,
      req.user.id,
    )

  const created = db
    .prepare(`${BASE_EVENT_SELECT} WHERE e.id = ?`)
    .get(Number(result.lastInsertRowid))

  return res.status(201).json({ event: toEventDto(created) })
})

// Organizer + owner only: update an event
router.put('/:id', requireAuth, requireRole('organizer'), (req, res) => {
  const eventId = Number(req.params.id)
  if (!Number.isInteger(eventId) || eventId <= 0) {
    return res.status(400).json({ error: 'Invalid event id' })
  }

  const existing = db.prepare('SELECT id, organizer_id FROM events WHERE id = ?').get(eventId)
  if (!existing) {
    return res.status(404).json({ error: 'Event not found' })
  }

  if (existing.organizer_id !== req.user.id) {
    return res
      .status(403)
      .json({ error: 'Forbidden: you can only edit events you created' })
  }

  const { error, data } = validateEventInput(req.body)
  if (error) {
    return res.status(400).json({ error })
  }

  db.prepare(
    `UPDATE events
     SET title = ?, category = ?, date = ?, time = ?, venue = ?, description = ?,
         updated_at = datetime('now')
     WHERE id = ?`,
  ).run(
    data.title,
    data.category,
    data.date,
    data.time,
    data.venue,
    data.description,
    eventId,
  )

  const updated = db.prepare(`${BASE_EVENT_SELECT} WHERE e.id = ?`).get(eventId)
  return res.json({ event: toEventDto(updated) })
})

// Organizer + owner only: delete an event
router.delete('/:id', requireAuth, requireRole('organizer'), (req, res) => {
  const eventId = Number(req.params.id)
  if (!Number.isInteger(eventId) || eventId <= 0) {
    return res.status(400).json({ error: 'Invalid event id' })
  }

  const existing = db.prepare('SELECT id, organizer_id FROM events WHERE id = ?').get(eventId)
  if (!existing) {
    return res.status(404).json({ error: 'Event not found' })
  }

  if (existing.organizer_id !== req.user.id) {
    return res
      .status(403)
      .json({ error: 'Forbidden: you can only delete events you created' })
  }

  db.prepare('DELETE FROM events WHERE id = ?').run(eventId)
  return res.status(204).end()
})

export default router
