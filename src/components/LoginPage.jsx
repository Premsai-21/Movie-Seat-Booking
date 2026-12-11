import { useState } from 'react'

export default function LoginPage({ onLogin }) {
  const [loginRole, setLoginRole] = useState('user')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [adminEmail, setAdminEmail] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [error, setError] = useState('')

  const handleRoleSwitch = (nextRole) => {
    setLoginRole(nextRole)
    setError('')
  }

  const handleUserSubmit = (e) => {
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
      role: 'user',
      name: trimmedName,
      email: trimmedEmail,
      phone: phone.trim() || '+91 9876543210',
    })
  }

  const handleAdminSubmit = (e) => {
    e.preventDefault()
    const trimmedEmail = adminEmail.trim().toLowerCase()
    if (trimmedEmail !== 'admin@showtime.in' || adminPassword !== 'admin123') {
      setError(
        'Invalid admin credentials. Use admin@showtime.in / admin123 or click Quick Admin Login.',
      )
      return
    }

    setError('')
    onLogin({
      role: 'admin',
      name: 'Admin',
      email: 'admin@showtime.in',
    })
  }

  const handleUserDemo = () => {
    onLogin({
      role: 'user',
      name: 'Prem',
      email: 'prem@showtime.in',
      phone: '+91 9876543210',
    })
  }

  const handleAdminDemo = () => {
    onLogin({
      role: 'admin',
      name: 'Admin',
      email: 'admin@showtime.in',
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
          <p>
            {loginRole === 'user'
              ? 'Sign in to browse showtimes, pick your seats, and book tickets'
              : 'Admin portal for managing movies, shows, and user bookings'}
          </p>
        </div>

        <div className="authRoleTabs" role="tablist" aria-label="Login type">
          <button
            type="button"
            role="tab"
            aria-selected={loginRole === 'user'}
            className={`authRoleTab${loginRole === 'user' ? ' active' : ''}`}
            onClick={() => handleRoleSwitch('user')}
          >
            User Login
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={loginRole === 'admin'}
            className={`authRoleTab${loginRole === 'admin' ? ' active' : ''}`}
            onClick={() => handleRoleSwitch('admin')}
          >
            Admin Login
          </button>
        </div>

        {loginRole === 'user' ? (
          <form className="authForm" onSubmit={handleUserSubmit} noValidate>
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
              <label htmlFor="loginPhone">Mobile Number (Optional)</label>
              <input
                id="loginPhone"
                type="tel"
                placeholder="+91 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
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
              onClick={handleUserDemo}
            >
              Quick Demo Login (Prem)
            </button>
          </form>
        ) : (
          <form className="authForm" onSubmit={handleAdminSubmit} noValidate>
            <div className="adminHintBanner">
              Demo Admin: <strong>admin@showtime.in</strong> /{' '}
              <strong>admin123</strong>
            </div>

            <div className="contactFieldGroup">
              <label htmlFor="adminEmail">Admin Email</label>
              <input
                id="adminEmail"
                type="email"
                placeholder="admin@showtime.in"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
              />
            </div>

            <div className="contactFieldGroup">
              <label htmlFor="adminPassword">Admin Password</label>
              <input
                id="adminPassword"
                type="password"
                placeholder="Enter admin password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
              />
            </div>

            {error && (
              <div className="alert warning" role="alert">
                <span className="alertText">{error}</span>
              </div>
            )}

            <button type="submit" className="authSubmitBtn">
              Open Admin Dashboard →
            </button>

            <button
              type="button"
              className="authDemoBtn"
              onClick={handleAdminDemo}
            >
              Quick Admin Login
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
