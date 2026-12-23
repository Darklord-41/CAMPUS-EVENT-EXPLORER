import jwt from 'jsonwebtoken'
import { AUTH_COOKIE_NAME, IS_PROD, JWT_EXPIRES_IN, JWT_SECRET } from '../config.js'

const COOKIE_MAX_AGE_MS = 2 * 60 * 60 * 1000 // 2 hours (matches default JWT_EXPIRES_IN)

export function signAuthToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      role: user.role,
      name: user.name,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN },
  )
}

export function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: IS_PROD,
    maxAge: COOKIE_MAX_AGE_MS,
    path: '/',
  })
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: IS_PROD,
    path: '/',
  })
}

function extractToken(req) {
  const cookieToken = req.cookies?.[AUTH_COOKIE_NAME]
  if (cookieToken) return cookieToken

  const authHeader = req.headers.authorization
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim()
  }

  return null
}

/**
 * Verifies the JWT from either the HttpOnly cookie or Authorization Bearer header.
 * Populates req.user = { id, role, name } or returns 401.
 */
export function requireAuth(req, res, next) {
  const token = extractToken(req)
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' })
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET)
    req.user = {
      id: Number(payload.sub),
      role: payload.role,
      name: payload.name,
    }
    return next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session token' })
  }
}

/**
 * Role-based access control guard. Always pair after requireAuth.
 */
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' })
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Forbidden: requires role ${allowedRoles.join(' or ')}`,
      })
    }

    return next()
  }
}
