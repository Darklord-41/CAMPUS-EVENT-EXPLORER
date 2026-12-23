import { apiRequest } from './apiClient.js'

export async function fetchEvents(signal) {
  const data = await apiRequest('/api/events', { signal })
  return data.events
}

export async function fetchMyEvents(signal) {
  const data = await apiRequest('/api/events/mine', { signal })
  return data.events
}

export async function createEvent(payload) {
  const data = await apiRequest('/api/events', {
    method: 'POST',
    body: payload,
  })
  return data.event
}

export async function updateEvent(eventId, payload) {
  const data = await apiRequest(`/api/events/${eventId}`, {
    method: 'PUT',
    body: payload,
  })
  return data.event
}

export async function deleteEvent(eventId) {
  await apiRequest(`/api/events/${eventId}`, {
    method: 'DELETE',
  })
}
