import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { ALLOWED_ROLES, ORGANIZER_INVITE_CODE } from '../config.js'
import { db, toPublicUser } from '../db.js'
import {
  clearAuthCookie,
  requireAuth,
  setAuthCookie,
  signAuthToken,
} from '../middleware/auth.js'

const router = Router()

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

router.post('/register', (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : ''
  const email =
    typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  const role =
    typeof req.body?.role === 'string' ? req.body.role.trim().toLowerCase() : 'student'
  const inviteCode =
    typeof req.body?.inviteCode === 'string' ? req.body.inviteCode.trim() : ''

  if (name.length < 2) {
    return res.status(400).json({ error: 'Name must be at least 2 characters' })
  }

  if (!EMAIL_REGEX.test(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address' })
  }

  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' })
  }

  if (!ALLOWED_ROLES.includes(role)) {
    return res.status(400).json({ error: 'Role must be either student or organizer' })
  }

  if (role === 'organizer' && ORGANIZER_INVITE_CODE) {
    if (inviteCode !== ORGANIZER_INVITE_CODE) {
      return res.status(403).json({ error: 'Invalid organizer invite code' })
    }
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email)
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists' })
  }

  const passwordHash = bcrypt.hashSync(password, 10)
  const result = db
    .prepare(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
    )
    .run(name, email, passwordHash, role)

  const userRow = db
    .prepare('SELECT id, name, email, role, created_at FROM users WHERE id = ?')
    .get(Number(result.lastInsertRowid))

  const token = signAuthToken(userRow)
  setAuthCookie(res, token)

  return res.status(201).json({ user: toPublicUser(userRow) })
})

router.post('/login', (req, res) => {
  const email =
    typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : ''
  const password = typeof req.body?.password === 'string' ? req.body.password : ''

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' })
  }

  const userRow = db
    .prepare(
      'SELECT id, name, email, password_hash, role, created_at FROM users WHERE email = ?',
    )
    .get(email)

  if (!userRow || !bcrypt.compareSync(password, userRow.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' })
  }

  const token = signAuthToken(userRow)
  setAuthCookie(res, token)

  return res.json({ user: toPublicUser(userRow) })
})

router.post('/logout', (_req, res) => {
  clearAuthCookie(res)
  return res.status(204).end()
})

router.get('/me', requireAuth, (req, res) => {
  const userRow = db
    .prepare('SELECT id, name, email, role, created_at FROM users WHERE id = ?')
    .get(req.user.id)

  if (!userRow) {
    clearAuthCookie(res)
    return res.status(401).json({ error: 'Account no longer exists' })
  }

  return res.json({ user: toPublicUser(userRow) })
})

export default router
