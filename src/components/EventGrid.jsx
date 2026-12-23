import EventCard from './EventCard.jsx'

// Receives the filtered events list, current user, and action handlers via props.
function EventGrid({
  events,
  user,
  bookmarkedIds,
  onToggleBookmark,
  onEditEvent,
  onDeleteEvent,
  onResetFilters,
  emptyTitle = 'No matching events found',
  emptyText = 'Try a different keyword or clear the active category filter.',
}) {
  if (events.length === 0) {
    return (
      <section className="event-grid-section" aria-label="Upcoming campus events">
        <div className="empty-state">
          <p className="empty-state-title">{emptyTitle}</p>
          <p className="empty-state-text">{emptyText}</p>
          <button type="button" className="reset-btn" onClick={onResetFilters}>
            Reset filters
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="event-grid-section" aria-label="Upcoming campus events">
      <div className="event-grid">
        {events.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            user={user}
            isBookmarked={bookmarkedIds.includes(event.id)}
            onToggleBookmark={onToggleBookmark}
            onEditEvent={onEditEvent}
            onDeleteEvent={onDeleteEvent}
          />
        ))}
      </div>
    </section>
  )
}

export default EventGrid
