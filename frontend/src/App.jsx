
import { useState } from 'react'
import HospitalLocator from './components/HospitalLocator'
import PregnancyDashboard from './components/PregnancyDashboard'
import BabyCareDashboard from './components/BabyCareDashboard'
import DailyBabyMessage from './components/DailyBabyMessage'
import Chatbot from './components/Chatbot'
import ReminderDashboard from './components/ReminderDashboard'
import './App.css'

const API_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000') + '/api/accounts/'

function App() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [token, setToken] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [isRegistering, setIsRegistering] = useState(false)

  const [registration, setRegistration] = useState({
    username: '',
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    date_of_birth: '',
    password: '',
    password2: ''
  })

  const handleLogin = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Invalid username or password.')
      }

      setToken(data.access)
      setPassword('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleRegistrationChange = (event) => {
    const { name, value } = event.target
    setRegistration(previous => ({
      ...previous,
      [name]: value
    }))
  }

  const handleRegister = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}register/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registration)
      })

      const data = await response.json()

      if (!response.ok) {
        const messages = Object.entries(data)
          .map(([field, value]) => {
            const detail = Array.isArray(value) ? value.join(' ') : value
            return `${field}: ${detail}`
          })
          .join(' ')
        throw new Error(messages || 'Registration failed.')
      }

      setUsername(registration.username)
      setPassword('')
      setRegistration({
        username: '',
        first_name: '',
        last_name: '',
        email: '',
        phone_number: '',
        date_of_birth: '',
        password: '',
        password2: ''
      })
      setIsRegistering(false)
      setError('Account created successfully! Please sign in.')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    setToken('')
    setUsername('')
    setPassword('')
    setError('')
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <span className="brand-icon">♡</span>
          <span>chAIld-care</span>
        </div>
        <p>Care, guidance and support for every little journey.</p>
      </header>

      {!token ? (
        <main className="login-container">
          <div className="login-card">
            <div className="login-icon">♡</div>

            <h1>{isRegistering ? 'Create Your Account' : 'Welcome, Mother!'}</h1>

            <p className="login-description">
              {isRegistering
                ? 'Join us on your motherhood journey.'
                : 'Sign in to continue your motherhood journey with us.'}
            </p>

            <form onSubmit={isRegistering ? handleRegister : handleLogin}>
              {isRegistering ? (
                <>
                  <label htmlFor="reg-username">Username</label>
                  <input
                    id="reg-username"
                    name="username"
                    value={registration.username}
                    onChange={handleRegistrationChange}
                    required
                  />

                  <label htmlFor="first-name">First Name</label>
                  <input
                    id="first-name"
                    name="first_name"
                    value={registration.first_name}
                    onChange={handleRegistrationChange}
                    required
                  />

                  <label htmlFor="last-name">Last Name</label>
                  <input
                    id="last-name"
                    name="last_name"
                    value={registration.last_name}
                    onChange={handleRegistrationChange}
                  />

                  <label htmlFor="email">Email</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={registration.email}
                    onChange={handleRegistrationChange}
                    required
                  />

                  <label htmlFor="phone">Phone Number</label>
                  <input
                    id="phone"
                    name="phone_number"
                    type="tel"
                    value={registration.phone_number}
                    onChange={handleRegistrationChange}
                  />

                  <label htmlFor="dob">Date of Birth</label>
                  <input
                    id="dob"
                    name="date_of_birth"
                    type="date"
                    value={registration.date_of_birth}
                    onChange={handleRegistrationChange}
                  />

                  <label htmlFor="reg-password">Password</label>
                  <input
                    id="reg-password"
                    name="password"
                    type="password"
                    value={registration.password}
                    onChange={handleRegistrationChange}
                    required
                  />

                  <label htmlFor="confirm-password">Confirm Password</label>
                  <input
                    id="confirm-password"
                    name="password2"
                    type="password"
                    value={registration.password2}
                    onChange={handleRegistrationChange}
                    required
                  />
                </>
              ) : (
                <>
                  <label htmlFor="username">Username</label>
                  <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={event => setUsername(event.target.value)}
                    placeholder="Enter your username"
                    required
                  />

                  <label htmlFor="password">Password</label>
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={event => setPassword(event.target.value)}
                    placeholder="Enter your password"
                    required
                  />
                </>
              )}

              {error && (
                <p className="login-error" role="alert">
                  {error}
                </p>
              )}

              <button type="submit" disabled={loading}>
                {loading
                  ? 'Please wait...'
                  : isRegistering
                    ? 'Create Account'
                    : 'Sign In'}
              </button>
            </form>

            <p className="auth-switch">
              {isRegistering
                ? 'Already have an account?'
                : "Don't have an account?"}
              {' '}
              <button
                type="button"
                className="auth-switch-button"
                onClick={() => {
                  setIsRegistering(!isRegistering)
                  setError('')
                }}
              >
                {isRegistering ? 'Sign In' : 'Register'}
              </button>
            </p>
          </div>
        </main>
      ) : (
        <main className="dashboard">
          <div className="dashboard-header">
            <div>
              <h1>Your Care Dashboard</h1>
              <p>Welcome back, {username}!</p>
            </div>

            <button className="logout-button" onClick={handleLogout}>
              Log Out
            </button>
          </div>

          <PregnancyDashboard token={token} />
          <BabyCareDashboard token={token} />
          <DailyBabyMessage token={token} />
          <Chatbot token={token} />
          <ReminderDashboard token={token} />
          <HospitalLocator token={token} />
        </main>
      )}

      <footer className="app-footer">
        <p>Made with care for mothers and little ones.</p>
      </footer>
    </div>
  )
}

export default App
