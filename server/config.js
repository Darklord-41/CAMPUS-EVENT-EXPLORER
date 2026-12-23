import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.join(__dirname, '.env') })

export const PORT = Number(process.env.PORT) || 4000
export const JWT_SECRET = process.env.JWT_SECRET
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '2h'
export const ORGANIZER_INVITE_CODE = process.env.ORGANIZER_INVITE_CODE || ''
export const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173'
export const IS_PROD = process.env.NODE_ENV === 'production'
export const AUTH_COOKIE_NAME = 'access_token'

if (!JWT_SECRET) {
  throw new Error('Missing JWT_SECRET environment variable in server/.env')
}

export const ALLOWED_ROLES = ['student', 'organizer']
export const ALLOWED_CATEGORIES = ['AI / ML', 'Web Dev', 'Design', 'Cloud']
