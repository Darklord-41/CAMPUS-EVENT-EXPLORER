// Top navigation bar displaying brand, role-specific actions, and auth controls.
function Navbar({
  user,
  isAuthLoading,
  bookmarkCount = 0,
  onOpenAuth,
  onOpenCreateEvent,
  onLogout,
}) {
  const isStudent = user?.role === 'student'
  const isOrganizer = user?.role === 'organizer'

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <span className="navbar-brand">Campus Event Explorer</span>

        <div className="navbar-actions">
          {isStudent && (
            <span
              className={`navbar-bookmarks${bookmarkCount > 0 ? ' has-bookmarks' : ''}`}
              aria-live="polite"
            >
              Saved ({bookmarkCount})
            </span>
          )}

          {isOrganizer && (
            <button
              type="button"
              className="btn-primary btn-sm"
              onClick={onOpenCreateEvent}
            >
              + Post Event
            </button>
          )}

          {isAuthLoading ? (
            <span className="navbar-auth-loading">Checking session...</span>
          ) : user ? (
            <div className="navbar-user">
              <span className="navbar-user-name">{user.name}</span>
              <span className={`role-badge role-${user.role}`}>
                {user.role === 'organizer' ? 'Organizer' : 'Student'}
              </span>
              <button type="button" className="btn-ghost btn-sm" onClick={onLogout}>
                Log out
              </button>
            </div>
          ) : (
            <div className="navbar-auth-buttons">
              <button
                type="button"
                className="btn-ghost btn-sm"
                onClick={() => onOpenAuth('login')}
              >
                Sign in
              </button>
              <button
                type="button"
                className="btn-primary btn-sm"
                onClick={() => onOpenAuth('register')}
              >
                Sign up
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Navbar
