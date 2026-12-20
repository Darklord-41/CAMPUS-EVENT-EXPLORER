const API_URL = 'https://jsonplaceholder.typicode.com/posts?_limit=6'

const REMOTE_CATEGORIES = ['AI / ML', 'Web Dev', 'Design', 'Cloud']
const REMOTE_DATES = ['10 Jan', '12 Jan', '15 Jan', '18 Jan', '21 Jan', '24 Jan']
const REMOTE_TIMES = ['06:00 PM', '02:30 PM', '10:30 AM', '04:00 PM', '05:15 PM', '11:00 AM']
const REMOTE_VENUES = [
  'Innovation Lab 204',
  'CS Seminar Hall A',
  'Design Studio 102',
  'Auditorium Annex',
  'Lab 305, Tech Block',
  'Room 110, Engineering Wing',
]

function capitalize(text) {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : ''
}

/*
 * Request–Response Lifecycle (open Chrome DevTools -> Network -> Fetch/XHR):
 * 1. Request: Browser sends an HTTP GET to jsonplaceholder.typicode.com.
 * 2. Response: Server replies with a status code (e.g., 200 OK) and headers.
 * 3. Status Check: fetch() only rejects on network failures, so we check
 *    response.ok to catch HTTP errors like 404 or 500 explicitly.
 * 4. Parse Body: response.json() reads the response stream into JS objects.
 * 5. Transform: We map each post into the EventCard shape so the UI stays unchanged.
 */
export async function fetchRemoteEvents(signal) {
  const response = await fetch(API_URL, { signal })

  if (!response.ok) {
    throw new Error('Failed to fetch events')
  }

  const posts = await response.json()

  return posts.map((post, index) => ({
    id: `api-${post.id}`,
    title: capitalize(post.title),
    category: REMOTE_CATEGORIES[index % REMOTE_CATEGORIES.length],
    date: REMOTE_DATES[index % REMOTE_DATES.length],
    time: REMOTE_TIMES[index % REMOTE_TIMES.length],
    venue: REMOTE_VENUES[index % REMOTE_VENUES.length],
    description: capitalize(post.body.replace(/\s+/g, ' ').trim()),
  }))
}
