import EventCard from './EventCard.jsx'

// Receives the filtered events list and bookmark state via props.
// Shows a helpful empty state with a reset button when nothing matches.
function EventGrid({ events, bookmarkedIds, onToggleBookmark, onResetFilters }) {
  if (events.length === 0) {
    return (
      <section className="event-grid-section" aria-label="Upcoming campus events">
        <div className="empty-state">
          <p className="empty-state-title">No matching events found</p>
          <p className="empty-state-text">
            Try a different keyword or clear the active category filter.
          </p>
          <button
            type="button"
            className="reset-btn"
            onClick={onResetFilters}
          >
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
            id={event.id}
            title={event.title}
            category={event.category}
            date={event.date}
            time={event.time}
            venue={event.venue}
            description={event.description}
            isBookmarked={bookmarkedIds.includes(event.id)}
            onToggleBookmark={onToggleBookmark}
          />
        ))}
      </div>
    </section>
  )
}

export default EventGrid
