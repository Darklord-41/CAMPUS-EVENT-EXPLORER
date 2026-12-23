// Displays a single campus event with role-appropriate actions:
// - Guests & Students see the Save event button (guests are prompted to sign in).
// - Organizers who own the event see Edit and Delete buttons.
function EventCard({
  event,
  user,
  isBookmarked,
  onToggleBookmark,
  onEditEvent,
  onDeleteEvent,
}) {
  const { id, title, category, date, time, venue, description, organizerId, organizerName } =
    event

  const isOrganizer = user?.role === 'organizer'
  const isOwner = isOrganizer && user.id === organizerId

  return (
    <article className="event-card" data-category={category}>
      <div className="event-card-top">
        <span className="event-category">{category}</span>
        {organizerName && <span className="event-organizer">by {organizerName}</span>}
      </div>
      <h2 className="event-title">{title}</h2>
      <p className="event-description">{description}</p>
      <div className="event-footer">
        <div className="event-meta">
          <span>
            {date} • {time}
          </span>
          <span>{venue}</span>
        </div>

        <div className="event-actions">
          {!isOrganizer && (
            <button
              type="button"
              className={`bookmark-btn${isBookmarked ? ' saved' : ''}`}
              onClick={() => onToggleBookmark(id)}
              aria-pressed={isBookmarked}
              aria-label={
                isBookmarked
                  ? `Remove bookmark for ${title}`
                  : `Save event: ${title}`
              }
            >
              {isBookmarked ? '♥ Saved' : '♡ Save event'}
            </button>
          )}

          {isOwner && (
            <>
              <button
                type="button"
                className="card-action-btn"
                onClick={() => onEditEvent(event)}
              >
                Edit
              </button>
              <button
                type="button"
                className="card-action-btn danger"
                onClick={() => onDeleteEvent(event)}
              >
                Delete
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  )
}

export default EventCard
