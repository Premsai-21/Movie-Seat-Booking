import { useState } from 'react'

export default function LoginPage({ onLogin }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmedName = name.trim()
    const trimmedEmail = email.trim()

    if (!trimmedName) {
      setError('Please enter your full name.')
      return
    }
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters.')
      return
    }

    setError('')
    onLogin({
      name: trimmedName,
      email: trimmedEmail,
    })
  }

  const handleGuestDemo = () => {
    onLogin({
      name: 'Prem',
      email: 'prem@showtime.in',
    })
  }

  return (
    <div className="authPage">
      <div className="authCard">
        <div className="authHeader">
          <div className="brandIcon authBrandIcon" aria-hidden="true">
            🎬
          </div>
          <h1>Welcome to ShowTime</h1>
          <p>Sign in to browse showtimes, pick your seats, and book tickets</p>
        </div>

        <form className="authForm" onSubmit={handleSubmit} noValidate>
          <div className="contactFieldGroup">
            <label htmlFor="loginName">Full Name</label>
            <input
              id="loginName"
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
            />
          </div>

          <div className="contactFieldGroup">
            <label htmlFor="loginEmail">Email Address</label>
            <input
              id="loginEmail"
              type="email"
              placeholder="you@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>

          <div className="contactFieldGroup">
            <label htmlFor="loginPassword">Password</label>
            <input
              id="loginPassword"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>

          {error && (
            <div className="alert warning" role="alert">
              <span className="alertText">{error}</span>
            </div>
          )}

          <button type="submit" className="authSubmitBtn">
            Sign In &amp; Browse Movies →
          </button>

          <button
            type="button"
            className="authDemoBtn"
            onClick={handleGuestDemo}
          >
            Quick Demo Login
          </button>
        </form>
      </div>
    </div>
  )
}
