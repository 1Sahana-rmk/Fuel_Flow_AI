
import { useState } from "react"

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"

function AuthPage({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")

    if (!email.trim() || !password.trim()) {
      setError("Please fill in all required fields.")
      return
    }

    if (isRegister && !name.trim()) {
      setError("Please enter your name.")
      return
    }

    if (isRegister && password !== confirmPassword) {
      setError("Passwords do not match.")
      return
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.")
      return
    }

    setLoading(true)

    try {
      const endpoint = isRegister
        ? "/api/auth/register"
        : "/api/auth/login"

      const body = isRegister
        ? { name: name.trim(), email: email.trim(), password }
        : { email: email.trim(), password }

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Authentication failed.")
      }

      if (isRegister) {
        setIsRegister(false)
        setName("")
        setPassword("")
        setConfirmPassword("")
        setError("Account created successfully! Please sign in.")
        return
      }

      onLogin(data.user, data.token)
    } catch (err) {
      setError(err.message || "Unable to connect to the server.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <span className="brand-icon">F</span>
        <span>
          FuelFlow<span className="brand-ai"> AI</span>
        </span>
      </div>

      <div className="auth-card">
        <div className="auth-tag">SMART FUEL DISCOVERY</div>

        <h1>{isRegister ? "Create your account" : "Welcome back."}</h1>

        <p className="auth-subtitle">
          {isRegister
            ? "Join FuelFlow and make every fuel stop smarter."
            : "Sign in to discover smarter fuel stops."}
        </p>

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div className="auth-field">
              <label htmlFor="auth-name">Full name</label>
              <input
                id="auth-name"
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="auth-field">
            <label htmlFor="auth-email">Email address</label>
            <input
              id="auth-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          {isRegister && (
            <div className="auth-field">
              <label htmlFor="auth-confirm">Confirm password</label>
              <input
                id="auth-confirm"
                type="password"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          )}

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : isRegister
                ? "Create Account"
                : "Sign In"}
            <span>↗</span>
          </button>
        </form>

        <div className="auth-switch">
          {isRegister
            ? "Already have an account?"
            : "Don't have an account?"}

          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister)
              setError("")
              setPassword("")
              setConfirmPassword("")
            }}
          >
            {isRegister ? "Sign In" : "Register"}
          </button>
        </div>
      </div>

      <div className="auth-footer">
        Making every fuel stop a smarter stop.
      </div>
    </div>
  )
}

export default AuthPage
