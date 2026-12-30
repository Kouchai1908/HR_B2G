import { useState, type FormEvent } from 'react'
import { login } from './auth'
import type { ClientSettings } from './settings'

type Props = {
  settings: ClientSettings | null
  onLoggedIn: () => void
}

export default function LoginPage({ settings, onLoggedIn }: Props) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setInfo('')
    setLoading(true)
    try {
      await login(username, password)
      onLoggedIn()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <span className="login-logo">
            {settings?.logo ? <img src={settings.logo} alt="" /> : settings?.short_name ?? 'HR'}
          </span>
          <div>
            <div className="login-org">{settings?.org_name ?? 'HR System'}</div>
            <div className="login-sub">Employee Self-Service</div>
          </div>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <h1>Welcome</h1>

          <label className="login-field">
            Username
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </label>

          <div className="login-field">
            <div className="login-row">
              <label htmlFor="password">Password</label>
              <button
                type="button"
                className="login-link"
                onClick={() => {
                  setError('')
                  setInfo('To reset your password, contact HR Admin or IT support.')
                }}
              >
                Forgot it?
              </button>
            </div>
            <div className="login-pass">
              <input
                id="password"
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="login-eye"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                  <circle cx="12" cy="12" r="3" />
                  {showPass && <path d="M2 2l20 20" />}
                </svg>
              </button>
            </div>
          </div>

          {error && <p role="alert" className="login-error">{error}</p>}
          {info && <p role="status" className="login-info">{info}</p>}

          <button type="submit" className="login-submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Log in'}
          </button>
        </form>
      </div>
    </div>
  )
}