import bcrypt from 'bcryptjs'
import { db } from './db.js'
import { INITIAL_EVENTS } from '../src/data/events.js'

function upsertUser({ name, email, password, role }) {
  const normalizedEmail = email.trim().toLowerCase()
  const existing = db
    .prepare('SELECT id FROM users WHERE email = ?')
    .get(normalizedEmail)

  if (existing) {
    return existing.id
  }

  const passwordHash = bcrypt.hashSync(password, 10)
  const result = db
    .prepare(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
    )
    .run(name, normalizedEmail, passwordHash, role)

  return Number(result.lastInsertRowid)
}

export function seedDatabase() {
  const organizerId = upsertUser({
    name: 'GDG Campus Lead',
    email: 'organizer@campus.edu',
    password: 'Password123!',
    role: 'organizer',
  })

  upsertUser({
    name: 'Aarav Student',
    email: 'student@campus.edu',
    password: 'Password123!',
    role: 'student',
  })

  const eventCount = db.prepare('SELECT COUNT(*) AS count FROM events').get().count
  if (eventCount === 0) {
    const insertEvent = db.prepare(`
      INSERT INTO events (title, category, date, time, venue, description, organizer_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `)

    for (const event of INITIAL_EVENTS) {
      insertEvent.run(
        event.title,
        event.category,
        event.date,
        event.time,
        event.venue,
        event.description,
        organizerId,
      )
    }
    console.log(`Seeded ${INITIAL_EVENTS.length} campus events.`)
  } else {
    console.log(`Events table already has ${eventCount} rows; skipping event seed.`)
  }

  console.log('Seed complete. Demo accounts:')
  console.log('  Organizer -> organizer@campus.edu / Password123!')
  console.log('  Student   -> student@campus.edu / Password123!')
}

// Run directly when executed via `node server/seed.js`
if (import.meta.url.endsWith(process.argv[1]?.replace(/\\/g, '/') ?? '')) {
  seedDatabase()
}
