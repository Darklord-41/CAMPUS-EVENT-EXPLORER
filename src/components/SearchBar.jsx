// Controlled search input: React state (`search`) is the single source of truth.
function SearchBar({ search, onSearchChange }) {
  return (
    <div className="search-bar">
      <label htmlFor="event-search" className="sr-only">
        Search events
      </label>
      <svg
        className="search-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
      {/* (1) User Input: typing triggers onChange -> calls App's event handler */}
      <input
        id="event-search"
        type="text"
        className="search-input"
        placeholder="Search by title, category, or venue..."
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
      />
      {/* Render clear button only when the input has text */}
      {search && (
        <button
          type="button"
          className="search-clear"
          onClick={() => onSearchChange('')}
          aria-label="Clear search"
        >
          ×
        </button>
      )}
    </div>
  )
}

export default SearchBar
