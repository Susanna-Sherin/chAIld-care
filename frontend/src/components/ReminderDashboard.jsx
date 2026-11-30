
import { useEffect, useState } from 'react'
import './ReminderDashboard.css'

const API_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000') + '/api/reminders/'

function ReminderDashboard({ token }) {
  const [reminders, setReminders] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('GENERAL')
  const [scheduledAt, setScheduledAt] = useState('')

  const fetchReminders = async () => {
    try {
      const response = await fetch(API_URL, {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (!response.ok) {
        throw new Error('Unable to load reminders.')
      }

      const data = await response.json()
      setReminders(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReminders()
  }, [token])

  const createReminder = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          description,
          category,
          scheduled_at: new Date(scheduledAt).toISOString()
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail || 'Unable to create reminder.'
        )
      }

      setReminders((previous) => [...previous, data])
      setTitle('')
      setDescription('')
      setCategory('GENERAL')
      setScheduledAt('')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const toggleCompleted = async (reminder) => {
    try {
      const response = await fetch(`${API_URL}${reminder.id}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          is_completed: !reminder.is_completed
        })
      })

      if (!response.ok) {
        throw new Error('Unable to update reminder.')
      }

      const updated = await response.json()

      setReminders((previous) =>
        previous.map((item) =>
          item.id === updated.id ? updated : item
        )
      )
    } catch (err) {
      setError(err.message)
    }
  }

  const deleteReminder = async (id) => {
    if (!window.confirm('Delete this reminder?')) return

    try {
      const response = await fetch(`${API_URL}${id}/`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })

      if (!response.ok) {
        throw new Error('Unable to delete reminder.')
      }

      setReminders((previous) =>
        previous.filter((item) => item.id !== id)
      )
    } catch (err) {
      setError(err.message)
    }
  }

  if (loading) return <p>Loading reminders...</p>

  return (
    <section className="reminder-dashboard">
      <div className="reminder-heading">
        <h2>Reminders</h2>
        <p>Keep track of appointments and important care activities.</p>
      </div>

      {error && <p className="reminder-error">{error}</p>}

      <form className="reminder-form" onSubmit={createReminder}>
        <h3>Add a Reminder</h3>

        <label htmlFor="reminder-title">Title</label>
        <input
          id="reminder-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. Doctor appointment"
          required
        />

        <label htmlFor="reminder-description">Description</label>
        <textarea
          id="reminder-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Optional details"
        />

        <label htmlFor="reminder-category">Category</label>
        <select
          id="reminder-category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          <option value="GENERAL">General</option>
          <option value="PREGNANCY">Pregnancy</option>
          <option value="BABY_CARE">Baby Care</option>
        </select>

        <label htmlFor="reminder-date">Date and Time</label>
        <input
          id="reminder-date"
          type="datetime-local"
          value={scheduledAt}
          onChange={(event) => setScheduledAt(event.target.value)}
          required
        />

        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Add Reminder'}
        </button>
      </form>

      <div className="reminder-list">
        <h3>Your Reminders ({reminders.length})</h3>

        {reminders.length === 0 ? (
          <p>No reminders yet. Add your first reminder above.</p>
        ) : (
          reminders.map((reminder) => (
            <article className="reminder-card" key={reminder.id}>
              <div>
                <h4>{reminder.title}</h4>
                <p>{reminder.description}</p>
                <p>
                  {reminder.category.replace('_', ' ')}
                </p>
                <p>
                  {new Date(reminder.scheduled_at).toLocaleString()}
                </p>
                <p>
                  {reminder.is_completed ? 'Completed' : 'Pending'}
                </p>
              </div>

              <div className="reminder-actions">
                <button
                  type="button"
                  onClick={() => toggleCompleted(reminder)}
                >
                  {reminder.is_completed ? 'Reopen' : 'Complete'}
                </button>

                <button
                  type="button"
                  onClick={() => deleteReminder(reminder.id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  )
}

export default ReminderDashboard
