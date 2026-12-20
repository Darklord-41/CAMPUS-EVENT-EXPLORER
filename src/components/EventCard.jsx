// JSX: Lets us write HTML-like markup directly inside JavaScript.
//      Curly braces `{ }` embed dynamic JS values inside that markup.
// Props: Inputs passed from a parent component (EventGrid) into a child (EventCard).
//        Destructuring them in the parameter list keeps the component easy to read.
function EventCard({
  id,
  title,
  category,
  date,
  time,
  venue,
  description,
  isBookmarked,
  onToggleBookmark,
}) {
  return (
    <article className="event-card" data-category={category}>
      <span className="event-category">{category}</span>
      <h2 className="event-title">{title}</h2>
      <p className="event-description">{description}</p>
      <div className="event-footer">
        <div className="event-meta">
          <span>
            {date} • {time}
          </span>
          <span>{venue}</span>
        </div>
        {/* (1) User Input: clicking toggles this event's saved state via callback prop */}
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
      </div>
    </article>
  )
}

export default EventCard
