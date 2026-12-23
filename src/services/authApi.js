import { apiRequest } from './apiClient.js'

export async function registerUser({ name, email, password, role, inviteCode }) {
  const data = await apiRequest('/api/auth/register', {
    method: 'POST',
    body: { name, email, password, role, inviteCode },
    skipUnauthorizedHandler: true,
  })
  return data.user
}

export async function loginUser({ email, password }) {
  const data = await apiRequest('/api/auth/login', {
    method: 'POST',
    body: { email, password },
    skipUnauthorizedHandler: true,
  })
  return data.user
}

export async function logoutUser() {
  await apiRequest('/api/auth/logout', {
    method: 'POST',
    skipUnauthorizedHandler: true,
  })
}

export async function getCurrentUser(signal) {
  const data = await apiRequest('/api/auth/me', {
    signal,
    skipUnauthorizedHandler: true,
  })
  return data.user
}
