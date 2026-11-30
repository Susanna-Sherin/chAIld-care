import { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import './Chatbot.css'

const API_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000') + '/api/chatbot/'

function Chatbot({ token }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchHistory = async () => {
    try {
      const response = await fetch(`${API_URL}history/`, {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (!response.ok) throw new Error('Unable to load chat history.')

      const data = await response.json()
      setMessages(data)
    } catch (err) {
      setError(err.message)
    }
  }

  useEffect(() => {
    fetchHistory()
  }, [token])

  const sendMessage = async (event) => {
    event.preventDefault()

    const question = input.trim()
    if (!question || loading) return

    setError('')
    setInput('')
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}chat/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ message: question })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to get a response.')
      }

      setMessages((previous) => [
        ...previous,
        { id: Date.now(), sender: 'USER', message: question },
        { id: Date.now() + 1, sender: 'AI', message: data.answer }
      ])
    } catch (err) {
      setError(err.message)
      setInput(question)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="chatbot">
      <div className="chatbot-heading">
        <h2>AI Ammamma ❤️</h2>
        <p>Your caring AI companion for your motherhood journey.</p>
      </div>

      <div className="chat-messages">
        {messages.length === 0 && (
          <p className="chat-empty">
            Hello Amma! I'm here whenever you need guidance or support.
          </p>
        )}

        {messages.map((item) => (
          <div
            key={item.id}
            className={`chat-message ${item.sender === 'USER' ? 'user-message' : 'ai-message'}`}
          >
            <strong>{item.sender === 'USER' ? 'You' : 'AI Ammamma'}</strong>
            {item.sender === 'AI' ? (
                <ReactMarkdown>{item.message}</ReactMarkdown>
            ) : (
                <p>{item.message}</p>
            )}
          </div>
        ))}

        {loading && <p className="chat-loading">AI Ammamma is thinking...</p>}
      </div>

      {error && <p className="chat-error">{error}</p>}

      <form className="chat-input-form" onSubmit={sendMessage}>
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask AI Ammamma something..."
          maxLength={2000}
          disabled={loading}
        />
        <button type="submit" disabled={loading || !input.trim()}>
          {loading ? 'Sending...' : 'Send'}
        </button>
      </form>

      <p className="chat-disclaimer">
        AI Ammamma provides general support, not medical diagnosis or treatment.
        Contact a healthcare professional for medical concerns.
      </p>
    </section>
  )
}

export default Chatbot
