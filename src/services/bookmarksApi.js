import { apiRequest } from './apiClient.js'

export async function fetchBookmarks(signal) {
  const data = await apiRequest('/api/bookmarks', { signal })
  return data.eventIds
}

export async function addBookmark(eventId) {
  await apiRequest(`/api/bookmarks/${eventId}`, {
    method: 'POST',
  })
}

export async function removeBookmark(eventId) {
  await apiRequest(`/api/bookmarks/${eventId}`, {
    method: 'DELETE',
  })
}
