
import { useEffect, useState } from 'react'
import './BabyCareDashboard.css'

const API_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000') + '/api/babycare/profiles/'

function BabyCareDashboard({ token }) {
  const [babies, setBabies] = useState([])
  const [name, setName] = useState('')
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [gender, setGender] = useState('OTHER')
  const [birthWeight, setBirthWeight] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const fetchBabies = async () => {
    try {
      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error('Unable to load baby profiles.')
      }

      const data = await response.json()
      setBabies(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBabies()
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
          name,
          date_of_birth: dateOfBirth,
          gender,
          birth_weight: birthWeight || null
        })
      })

      const data = await response.json()

      if (!response.ok) {
        const message =
          data.date_of_birth?.[0] ||
          data.birth_weight?.[0] ||
          data.name?.[0] ||
          data.detail ||
          'Unable to save baby profile.'

        throw new Error(message)
      }

      setBabies((previous) => [...previous, data])
      setName('')
      setDateOfBirth('')
      setGender('OTHER')
      setBirthWeight('')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p>Loading baby profiles...</p>
  }

  return (
    <section className="baby-dashboard">
      <div className="baby-heading">
        <h2>Baby Care Journey</h2>
        <p>Follow your little one's growth and milestones.</p>
      </div>

      {error && <p className="baby-error">{error}</p>}

      {babies.length === 0 ? (
        <p className="baby-empty">
          No baby profiles yet. Add your baby's information below.
        </p>
      ) : (
        <div className="baby-cards">
          {babies.map((baby) => (
            <article className="baby-card" key={baby.id}>
              <h3>{baby.name}</h3>
              <p>Date of Birth: {baby.date_of_birth}</p>
              <p>Gender: {baby.gender}</p>
              <p>
                Birth Weight: {baby.birth_weight ?? 'Not specified'}
              </p>
              <div className="baby-age">
                <strong>{baby.age_in_days}</strong>
                <span>Days old</span>
                <strong>{baby.age_in_months}</strong>
                <span>Months old</span>
              </div>
            </article>
          ))}
        </div>
      )}

      <form className="baby-form" onSubmit={handleSubmit}>
        <h3>Add Baby Profile</h3>

        <label htmlFor="baby-name">Baby's Name</label>
        <input
          id="baby-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Enter baby's name"
          required
        />

        <label htmlFor="baby-dob">Date of Birth</label>
        <input
          id="baby-dob"
          type="date"
          max={new Date().toISOString().split('T')[0]}
          value={dateOfBirth}
          onChange={(event) => setDateOfBirth(event.target.value)}
          required
        />

        <label htmlFor="baby-gender">Gender</label>
        <select
          id="baby-gender"
          value={gender}
          onChange={(event) => setGender(event.target.value)}
        >
          <option value="MALE">Male</option>
          <option value="FEMALE">Female</option>
          <option value="OTHER">Other</option>
        </select>

        <label htmlFor="baby-weight">Birth Weight (kg)</label>
        <input
          id="baby-weight"
          type="number"
          step="0.01"
          min="0.1"
          max="10"
          value={birthWeight}
          onChange={(event) => setBirthWeight(event.target.value)}
          placeholder="Example: 3.2"
        />

        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save Baby Profile'}
        </button>
      </form>
    </section>
  )
}

export default BabyCareDashboard
