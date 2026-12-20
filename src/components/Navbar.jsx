// Top navigation bar displaying the brand name and live bookmark counter.
// Passing bookmarkCount as a prop keeps Navbar in sync whenever App state updates.
function Navbar({ bookmarkCount = 0 }) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <span className="navbar-brand">Campus Event Explorer</span>
        <span
          className={`navbar-bookmarks${bookmarkCount > 0 ? ' has-bookmarks' : ''}`}
          aria-live="polite"
        >
          Saved ({bookmarkCount})
        </span>
      </div>
    </header>
  )
}

export default Navbar
