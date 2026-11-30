
import { useEffect, useState } from 'react'
import './DailyBabyMessage.css'

const API_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000') + '/api/daily-messages/'

function DailyBabyMessage({ token }) {
  const [message, setMessage] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')

  const fetchTodayMessage = async () => {
    try {
      const response = await fetch(`${API_URL}today/`, {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (response.ok) {
        const data = await response.json()
        setMessage(data)
      } else if (response.status === 404) {
        setMessage(null)
      } else {
        throw new Error('Unable to load today’s message.')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const fetchHistory = async () => {
    try {
      const response = await fetch(`${API_URL}history/`, {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (!response.ok) throw new Error('Unable to load message history.')

      const data = await response.json()
      setHistory(data)
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    fetchTodayMessage()
    fetchHistory()
  }, [token])

  const generateMessage = async () => {
    setGenerating(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}generate/`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to generate message.')
      }

      setMessage(data)
      await fetchHistory()
    } catch (err) {
      setError(err.message)
    } finally {
      setGenerating(false)
    }
  }

  if (loading) return <p>Loading your baby’s message...</p>

  return (
    <section className="daily-message">
      <div className="daily-message-heading">
        <h2>A Little Message from Baby ❤️</h2>
        <p>A special little note for you and your motherhood journey.</p>
      </div>

      {error && <p className="message-error">{error}</p>}

      <div className="message-card">
        {message ? (
          <>
            <p className="message-text">“{message.message}”</p>
            <p className="message-meta">
              Pregnancy Week: {message.pregnancy_week}
            </p>
            <p className="message-meta">Date: {message.message_date}</p>
          </>
        ) : (
          <p>No message generated for today yet.</p>
        )}

        <button onClick={generateMessage} disabled={generating}>
          {generating ? 'Creating your message...' : 'Generate Today’s Message'}
        </button>
      </div>

      <div className="message-history">
        <h3>Previous Messages</h3>

        {history.length === 0 ? (
          <p>No previous messages available.</p>
        ) : (
          history.map((item) => (
            <article className="history-item" key={item.id}>
              <p>{item.message}</p>
              <small>{item.message_date}</small>
            </article>
          ))
        )}
      </div>

      <p className="message-disclaimer">
        These are fictional, AI-generated messages for emotional enjoyment,
        not actual communication from your baby or medical advice.
      </p>
    </section>
  )
}

export default DailyBabyMessage
