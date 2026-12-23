import { useEffect, useState } from 'react'

function AuthModal({ isOpen, initialMode = 'login', onClose, onLogin, onRegister }) {
  const [mode, setMode] = useState(initialMode)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('student')
  const [inviteCode, setInviteCode] = useState('')
  const [error, setError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    setMode(initialMode)
    setError(null)
  }, [isOpen, initialMode])

  useEffect(() => {
    if (!isOpen) return
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const isRegister = mode === 'register'

  async function handleSubmit(event) {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      if (isRegister) {
        await onRegister({
          name,
          email,
          password,
          role,
          inviteCode: role === 'organizer' ? inviteCode : undefined,
        })
      } else {
        await onLogin({ email, password })
      }
      setPassword('')
      setInviteCode('')
      onClose()
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="auth-modal-title" className="modal-title">
              {isRegister ? 'Create an account' : 'Welcome back'}
            </h2>
            <p className="modal-subtitle">
              {isRegister
                ? 'Choose Student to save events or Organizer to post events.'
                : 'Sign in with your campus account to continue.'}
            </p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close authentication dialog"
          >
            &times;
          </button>
        </div>

        <div className="modal-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            role="tab"
            aria-selected={!isRegister}
            className={`modal-tab${!isRegister ? ' active' : ''}`}
            onClick={() => {
              setMode('login')
              setError(null)
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isRegister}
            className={`modal-tab${isRegister ? ' active' : ''}`}
            onClick={() => {
              setMode('register')
              setError(null)
            }}
          >
            Create Account
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}

          {isRegister && (
            <label className="form-field">
              <span className="form-label">Full name</span>
              <input
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Priya Sharma"
                required
                minLength={2}
                autoComplete="name"
              />
            </label>
          )}

          <label className="form-field">
            <span className="form-label">Email address</span>
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@campus.edu"
              required
              autoComplete="email"
            />
          </label>

          <label className="form-field">
            <span className="form-label">Password</span>
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isRegister ? 'At least 8 characters' : 'Enter your password'}
              required
              minLength={isRegister ? 8 : 1}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
            />
          </label>

          {isRegister && (
            <>
              <fieldset className="role-fieldset">
                <legend className="form-label">Account type</legend>
                <div className="role-options">
                  <button
                    type="button"
                    className={`role-option${role === 'student' ? ' active' : ''}`}
                    aria-pressed={role === 'student'}
                    onClick={() => setRole('student')}
                  >
                    <strong>Student</strong>
                    <span>Browse &amp; save events</span>
                  </button>
                  <button
                    type="button"
                    className={`role-option${role === 'organizer' ? ' active' : ''}`}
                    aria-pressed={role === 'organizer'}
                    onClick={() => setRole('organizer')}
                  >
                    <strong>Organizer</strong>
                    <span>Post &amp; manage events</span>
                  </button>
                </div>
              </fieldset>

              {role === 'organizer' && (
                <label className="form-field">
                  <span className="form-label">
                    Organizer invite code <span className="form-optional">(if required)</span>
                  </span>
                  <input
                    type="text"
                    className="form-input"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    placeholder="Leave blank for open demo access"
                    autoComplete="off"
                  />
                </label>
              )}
            </>
          )}

          <button type="submit" className="btn-primary modal-submit" disabled={isSubmitting}>
            {isSubmitting
              ? isRegister
                ? 'Creating account...'
                : 'Signing in...'
              : isRegister
                ? 'Create account'
                : 'Sign in'}
          </button>

          {!isRegister && (
            <p className="demo-hint">
              Demo: <code>student@campus.edu</code> or <code>organizer@campus.edu</code>{' '}
              (password: <code>Password123!</code>)
            </p>
          )}
        </form>
      </div>
    </div>
  )
}

export default AuthModal
