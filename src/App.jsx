import { useEffect, useState } from 'react'
import './App.css'
import Navbar from './components/Navbar.jsx'
import HeroSection from './components/HeroSection.jsx'
import SearchBar from './components/SearchBar.jsx'
import CategoryFilter from './components/CategoryFilter.jsx'
import EventGrid from './components/EventGrid.jsx'
import Footer from './components/Footer.jsx'
import AuthModal from './components/AuthModal.jsx'
import EventFormModal from './components/EventFormModal.jsx'
import { useAuth } from './context/AuthContext.jsx'
import {
  createEvent,
  deleteEvent,
  fetchEvents,
  updateEvent,
} from './services/eventsApi.js'
import {
  addBookmark,
  fetchBookmarks,
  removeBookmark,
} from './services/bookmarksApi.js'

const SKELETON_COUNT = 6

function App() {
  const { user, isAuthLoading, login, register, logout } = useAuth()

  // Events loaded from the Express + SQLite backend
  const [events, setEvents] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [retryCount, setRetryCount] = useState(0)

  // Interactive UI state for filtering, role tabs, and persisted student bookmarks
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [viewMode, setViewMode] = useState('all') // 'all' | 'saved' | 'mine'
  const [bookmarkedIds, setBookmarkedIds] = useState([])
  const [actionMessage, setActionMessage] = useState(null)

  // Modal state
  const [authModal, setAuthModal] = useState({ open: false, mode: 'login' })
  const [eventModal, setEventModal] = useState({ open: false, eventToEdit: null })

  const isStudent = user?.role === 'student'
  const isOrganizer = user?.role === 'organizer'

  // Reset role-specific view mode when auth state changes
  useEffect(() => {
    if (!user) {
      setViewMode('all')
      setBookmarkedIds([])
      return
    }
    if (user.role === 'student' && viewMode === 'mine') {
      setViewMode('all')
    }
    if (user.role === 'organizer' && viewMode === 'saved') {
      setViewMode('all')
    }
  }, [user, viewMode])

  // Load events from /api/events
  useEffect(() => {
    const controller = new AbortController()

    async function loadEvents() {
      setIsLoading(true)
      setError(null)
      try {
        const remoteEvents = await fetchEvents(controller.signal)
        setEvents(remoteEvents)
      } catch (err) {
        if (err.name === 'AbortError') return
        setError(err.message || 'Failed to load events')
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    loadEvents()
    return () => controller.abort()
  }, [retryCount])

  // Load persisted bookmarks when signed in as a student
  useEffect(() => {
    if (!isStudent) {
      setBookmarkedIds([])
      return
    }

    const controller = new AbortController()

    async function loadBookmarks() {
      try {
        const ids = await fetchBookmarks(controller.signal)
        setBookmarkedIds(ids)
      } catch (err) {
        if (err.name === 'AbortError') return
        setBookmarkedIds([])
      }
    }

    loadBookmarks()
    return () => controller.abort()
  }, [isStudent, user?.id])

  // Auto-dismiss transient feedback banners
  useEffect(() => {
    if (!actionMessage) return
    const timer = setTimeout(() => setActionMessage(null), 3500)
    return () => clearTimeout(timer)
  }, [actionMessage])

  function handleRetry() {
    setRetryCount((count) => count + 1)
  }

  function handleResetFilters() {
    setSearch('')
    setSelectedCategory('All')
    setViewMode('all')
  }

  function handleOpenAuth(mode = 'login') {
    setAuthModal({ open: true, mode })
  }

  async function handleLogout() {
    await logout()
    setActionMessage({ type: 'info', text: 'You have been signed out.' })
  }

  async function handleToggleBookmark(eventId) {
    if (!user) {
      setActionMessage({
        type: 'info',
        text: 'Sign in as a Student to save events.',
      })
      handleOpenAuth('login')
      return
    }

    if (!isStudent) return

    const wasSaved = bookmarkedIds.includes(eventId)
    // Optimistic update
    setBookmarkedIds((prev) =>
      wasSaved ? prev.filter((id) => id !== eventId) : [...prev, eventId],
    )

    try {
      if (wasSaved) {
        await removeBookmark(eventId)
      } else {
        await addBookmark(eventId)
      }
    } catch (err) {
      // Revert optimistic update on failure
      setBookmarkedIds((prev) =>
        wasSaved ? [...prev, eventId] : prev.filter((id) => id !== eventId),
      )
      setActionMessage({
        type: 'error',
        text: err.message || 'Could not update saved event.',
      })
    }
  }

  async function handleSaveEvent(payload, eventId) {
    if (eventId) {
      const updated = await updateEvent(eventId, payload)
      setEvents((prev) =>
        prev.map((item) => (item.id === eventId ? updated : item)),
      )
      setActionMessage({ type: 'success', text: 'Event updated successfully.' })
    } else {
      const created = await createEvent(payload)
      setEvents((prev) => [created, ...prev])
      setActionMessage({ type: 'success', text: 'New event published!' })
    }
  }

  async function handleDeleteEvent(eventItem) {
    const confirmed = window.confirm(
      `Delete "${eventItem.title}"? This action cannot be undone.`,
    )
    if (!confirmed) return

    try {
      await deleteEvent(eventItem.id)
      setEvents((prev) => prev.filter((item) => item.id !== eventItem.id))
      setActionMessage({ type: 'success', text: 'Event deleted.' })
    } catch (err) {
      setActionMessage({
        type: 'error',
        text: err.message || 'Could not delete event.',
      })
    }
  }

  // Derive visible events from role tab, category filter, and search query
  const scopedEvents = events.filter((event) => {
    if (viewMode === 'saved' && isStudent) {
      return bookmarkedIds.includes(event.id)
    }
    if (viewMode === 'mine' && isOrganizer) {
      return event.organizerId === user.id
    }
    return true
  })

  const normalizedQuery = search.trim().toLowerCase()
  const filteredEvents = scopedEvents.filter((event) => {
    const matchesCategory =
      selectedCategory === 'All' || event.category === selectedCategory

    const matchesSearch =
      normalizedQuery === '' ||
      event.title.toLowerCase().includes(normalizedQuery) ||
      event.category.toLowerCase().includes(normalizedQuery) ||
      event.venue.toLowerCase().includes(normalizedQuery) ||
      (event.organizerName &&
        event.organizerName.toLowerCase().includes(normalizedQuery))

    return matchesCategory && matchesSearch
  })

  const statusText = isLoading
    ? 'Loading events...'
    : error
      ? 'Unable to load events'
      : `Showing ${filteredEvents.length} of ${scopedEvents.length} events`

  const emptyTitle =
    viewMode === 'saved'
      ? 'No saved events yet'
      : viewMode === 'mine'
        ? 'You have not posted any events yet'
        : 'No matching events found'

  const emptyText =
    viewMode === 'saved'
      ? 'Browse All Events and click "Save event" to build your campus schedule.'
      : viewMode === 'mine'
        ? 'Click "+ Post Event" in the navigation bar to publish your first event.'
        : 'Try a different keyword or clear the active category filter.'

  return (
    <div className="app">
      <Navbar
        user={user}
        isAuthLoading={isAuthLoading}
        bookmarkCount={bookmarkedIds.length}
        onOpenAuth={handleOpenAuth}
        onOpenCreateEvent={() => setEventModal({ open: true, eventToEdit: null })}
        onLogout={handleLogout}
      />

      <main>
        <HeroSection />

        {actionMessage && (
          <div className="toast-wrapper">
            <div className={`toast toast-${actionMessage.type}`} role="status">
              {actionMessage.text}
            </div>
          </div>
        )}

        <section className="controls" aria-label="Search, filter, and views">
          <div className="controls-top">
            <SearchBar search={search} onSearchChange={setSearch} />

            {(isStudent || isOrganizer) && (
              <div className="data-source">
                <span className="data-source-label">View</span>
                <div className="data-source-toggle" role="group" aria-label="Event view">
                  <button
                    type="button"
                    className={`source-btn${viewMode === 'all' ? ' active' : ''}`}
                    onClick={() => setViewMode('all')}
                    aria-pressed={viewMode === 'all'}
                  >
                    All Events
                  </button>
                  {isStudent && (
                    <button
                      type="button"
                      className={`source-btn${viewMode === 'saved' ? ' active' : ''}`}
                      onClick={() => setViewMode('saved')}
                      aria-pressed={viewMode === 'saved'}
                    >
                      Saved ({bookmarkedIds.length})
                    </button>
                  )}
                  {isOrganizer && (
                    <button
                      type="button"
                      className={`source-btn${viewMode === 'mine' ? ' active' : ''}`}
                      onClick={() => setViewMode('mine')}
                      aria-pressed={viewMode === 'mine'}
                    >
                      My Events
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="controls-bottom">
            <CategoryFilter
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
            <p className="results-count" aria-live="polite">
              {statusText}
            </p>
          </div>
        </section>

        {isLoading ? (
          <section
            className="event-grid-section"
            aria-label="Loading campus events"
            aria-busy="true"
          >
            <div className="event-grid">
              {Array.from({ length: SKELETON_COUNT }, (_, index) => (
                <div className="skeleton-card" key={index} aria-hidden="true">
                  <span className="skeleton-line skeleton-badge" />
                  <span className="skeleton-line skeleton-title" />
                  <span className="skeleton-line skeleton-text" />
                  <span className="skeleton-line skeleton-text short" />
                  <div className="skeleton-footer">
                    <span className="skeleton-line skeleton-meta" />
                    <span className="skeleton-line skeleton-button" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : error ? (
          <section className="event-grid-section" aria-label="Event loading error">
            <div className="error-banner" role="alert">
              <div className="error-banner-copy">
                <p className="error-banner-title">Could not load campus events</p>
                <p className="error-banner-message">
                  {error}. Make sure the API server is running with{' '}
                  <code>npm run server</code>.
                </p>
              </div>
              <button type="button" className="retry-btn" onClick={handleRetry}>
                Retry
              </button>
            </div>
          </section>
        ) : (
          <EventGrid
            events={filteredEvents}
            user={user}
            bookmarkedIds={bookmarkedIds}
            onToggleBookmark={handleToggleBookmark}
            onEditEvent={(eventItem) =>
              setEventModal({ open: true, eventToEdit: eventItem })
            }
            onDeleteEvent={handleDeleteEvent}
            onResetFilters={handleResetFilters}
            emptyTitle={emptyTitle}
            emptyText={emptyText}
          />
        )}
      </main>

      <Footer />

      <AuthModal
        isOpen={authModal.open}
        initialMode={authModal.mode}
        onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
        onLogin={login}
        onRegister={register}
      />

      <EventFormModal
        isOpen={eventModal.open}
        eventToEdit={eventModal.eventToEdit}
        onClose={() => setEventModal({ open: false, eventToEdit: null })}
        onSubmit={handleSaveEvent}
      />
    </div>
  )
}

export default App
