import { useState } from 'react'
import { Link } from 'react-router-dom'
import { errorMessage } from '../lib/api'

export function AuthForm({ title, fields, submitLabel, onSubmit, footer }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((field) => [field.name, '']))
  )
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await onSubmit(values)
    } catch (problem) {
      setError(errorMessage(problem))
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      <h1>{title}</h1>
      <form onSubmit={submit} className="card vertical-form" aria-describedby={error ? 'form-error' : undefined}>
        {error && <p id="form-error" className="banner" role="alert">{error}</p>}
        {fields.map(({ name, label, hint, ...input }) => (
          <div className="field" key={name}>
            <label htmlFor={name}>{label}</label>
            <input
              {...input}
              id={name}
              name={name}
              required
              aria-describedby={hint ? `${name}-hint` : undefined}
              value={values[name]}
              onChange={(event) => setValues({ ...values, [name]: event.target.value })}
            />
            {hint && <p id={`${name}-hint`} className="hint">{hint}</p>}
          </div>
        ))}
        <button type="submit" className="main-button" disabled={busy}>
          {busy ? 'Please wait...' : submitLabel}
        </button>
      </form>
      <p>{footer} · <Link to="/">Home</Link></p>
    </main>
  )
}
