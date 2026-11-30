
import { useEffect, useState } from 'react'
import './PregnancyDashboard.css'

const API_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000') + '/api/pregnancy/profile/'

function PregnancyDashboard({ token }) {
  const [profile, setProfile] = useState(null)
  const [lastPeriodDate, setLastPeriodDate] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const fetchProfile = async () => {
    try {
      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error('Unable to load pregnancy profile.')
      }

      const data = await response.json()
      setProfile(data.length > 0 ? data[0] : null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProfile()
  }, [token])

  const handleSubmit = async (event) => {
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
          last_period_date: lastPeriodDate
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.last_period_date?.[0] ||
          data.detail ||
          'Unable to save pregnancy profile.'
        )
      }

      setProfile(data)
      setLastPeriodDate('')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p>Loading pregnancy information...</p>
  }

  return (
    <section className="pregnancy-dashboard">
      <div className="pregnancy-heading">
        <h2>Pregnancy Journey</h2>
        <p>Your pregnancy progress and personalized information.</p>
      </div>

      {error && <p className="pregnancy-error">{error}</p>}

      {!profile ? (
        <form className="pregnancy-form" onSubmit={handleSubmit}>
          <h3>Create Your Pregnancy Profile</h3>

          <label htmlFor="last-period">
            First day of your last menstrual period
          </label>

          <input
            id="last-period"
            type="date"
            value={lastPeriodDate}
            max={new Date().toISOString().split('T')[0]}
            onChange={(event) => setLastPeriodDate(event.target.value)}
            required
          />

          <button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save Pregnancy Profile'}
          </button>
        </form>
      ) : (
        <>
          <div className="pregnancy-status">
            <span>{profile.pregnancy_status}</span>
            {profile.trimester && <span>{profile.trimester}</span>}
          </div>

          <div className="pregnancy-cards">
            <article className="pregnancy-card">
              <h3>Pregnancy Week</h3>
              <strong>
                {profile.pregnancy_week ?? '—'}
              </strong>
              <p>Current pregnancy week</p>
            </article>

            <article className="pregnancy-card">
              <h3>Days Pregnant</h3>
              <strong>{profile.days_pregnant}</strong>
              <p>Total days since last period</p>
            </article>

            <article className="pregnancy-card">
              <h3>Expected Delivery</h3>
              <strong className="delivery-date">
                {profile.expected_delivery_date}
              </strong>
              <p>Estimated due date</p>
            </article>
          </div>
        </>
      )}
    </section>
  )
}

export default PregnancyDashboard
