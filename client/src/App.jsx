import { useState } from 'react'
import './App.css'

function App() {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [feedback, setFeedback] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleChange = (event) => {
    setForm((currentForm) => ({
      ...currentForm,
      [event.target.name]: event.target.value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFeedback(null)
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(form),
      })
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed')
      }

      setFeedback({
        type: 'success',
        message: data.message || 'Registration successful',
      })
      setForm((currentForm) => ({ ...currentForm, password: '' }))
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Registration failed',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="signup-page">
      <section className="signup-card" aria-labelledby="signup-title">
        <p className="brand">PhishGuard</p>
        <h1 id="signup-title" className="signup-title">Create your account</h1>
        <p className="signup-description">
          Sign up to start protecting yourself from phishing.
        </p>

        <form className="signup-form" onSubmit={handleSubmit}>
          <label htmlFor="name">Name</label>
          <input
            autoComplete="name"
            id="name"
            maxLength={50}
            minLength={2}
            name="name"
            onChange={handleChange}
            required
            value={form.name}
          />

          <label htmlFor="email">Email</label>
          <input
            autoComplete="email"
            id="email"
            maxLength={254}
            name="email"
            onChange={handleChange}
            required
            type="email"
            value={form.email}
          />

          <label htmlFor="password">Password</label>
          <input
            autoComplete="new-password"
            id="password"
            maxLength={72}
            minLength={8}
            name="password"
            onChange={handleChange}
            required
            type="password"
            value={form.password}
          />

          <button className="signup-button" disabled={isSubmitting} type="submit">
            {isSubmitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        {feedback && (
          <p className={`feedback feedback--${feedback.type}`} role="status">
            {feedback.message}
          </p>
        )}
      </section>
    </main>
  )
}

export default App
