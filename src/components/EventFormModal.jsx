import { useEffect, useState } from 'react'

const EVENT_CATEGORIES = ['AI / ML', 'Web Dev', 'Design', 'Cloud']

const EMPTY_FORM = {
  title: '',
  category: 'Web Dev',
  date: '',
  time: '',
  venue: '',
  description: '',
}

function EventFormModal({ isOpen, eventToEdit, onClose, onSubmit }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const isEditing = Boolean(eventToEdit)

  useEffect(() => {
    if (!isOpen) return
    setError(null)
    if (eventToEdit) {
      setForm({
        title: eventToEdit.title || '',
        category: eventToEdit.category || 'Web Dev',
        date: eventToEdit.date || '',
        time: eventToEdit.time || '',
        venue: eventToEdit.venue || '',
        description: eventToEdit.description || '',
      })
    } else {
      setForm(EMPTY_FORM)
    }
  }, [isOpen, eventToEdit])

  useEffect(() => {
    if (!isOpen) return
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      await onSubmit(form, eventToEdit?.id)
      onClose()
    } catch (err) {
      setError(err.message || 'Could not save event. Please try again.')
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
        className="modal-dialog modal-dialog-wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-form-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="event-form-title" className="modal-title">
              {isEditing ? 'Edit event' : 'Post a new event'}
            </h2>
            <p className="modal-subtitle">
              {isEditing
                ? 'Update the details for your campus event.'
                : 'Publish a workshop, talk, or hackathon for students to discover.'}
            </p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close event form dialog"
          >
            &times;
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}

          <label className="form-field">
            <span className="form-label">Event title</span>
            <input
              type="text"
              className="form-input"
              value={form.title}
              onChange={(e) => handleChange('title', e.target.value)}
              placeholder="e.g. Cloud Native Bootcamp"
              required
              minLength={3}
            />
          </label>

          <div className="form-row">
            <label className="form-field">
              <span className="form-label">Category</span>
              <select
                className="form-input"
                value={form.category}
                onChange={(e) => handleChange('category', e.target.value)}
              >
                {EVENT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span className="form-label">Venue</span>
              <input
                type="text"
                className="form-input"
                value={form.venue}
                onChange={(e) => handleChange('venue', e.target.value)}
                placeholder="e.g. Auditorium Annex"
                required
              />
            </label>
          </div>

          <div className="form-row">
            <label className="form-field">
              <span className="form-label">Date</span>
              <input
                type="text"
                className="form-input"
                value={form.date}
                onChange={(e) => handleChange('date', e.target.value)}
                placeholder="e.g. 28 Jan"
                required
              />
            </label>

            <label className="form-field">
              <span className="form-label">Time</span>
              <input
                type="text"
                className="form-input"
                value={form.time}
                onChange={(e) => handleChange('time', e.target.value)}
                placeholder="e.g. 05:00 PM"
                required
              />
            </label>
          </div>

          <label className="form-field">
            <span className="form-label">Description</span>
            <textarea
              className="form-input form-textarea"
              rows={3}
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Tell students what they will learn or build..."
              required
              minLength={10}
            />
          </label>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={isSubmitting}>
              {isSubmitting
                ? 'Saving...'
                : isEditing
                  ? 'Save changes'
                  : 'Publish event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EventFormModal
