import { Link, useNavigate } from 'react-router-dom'
import * as api from '../lib/api'
import { AuthForm } from './AuthForm'

const FIELDS = [
  { name: 'firstname', label: 'First name', type: 'text', autoComplete: 'given-name' },
  { name: 'lastname', label: 'Last name', type: 'text', autoComplete: 'family-name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  {
    name: 'password',
    label: 'Password',
    type: 'password',
    autoComplete: 'new-password',
    hint: 'At least 9 characters, with an uppercase letter, a lowercase letter, a number and a symbol. No spaces.'
  }
]

export function Signup() {
  const navigate = useNavigate()

  return (
    <AuthForm
      title="Sign up"
      fields={FIELDS}
      submitLabel="Sign up"
      onSubmit={async (values) => {
        await api.signup(values)
        navigate('/login', { state: { created: true } })
      }}
      footer={<Link to="/login">Log in</Link>}
    />
  )
}
