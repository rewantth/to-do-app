import { useContext } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/auth'
import { AuthForm } from './AuthForm'

const FIELDS = [
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' }
]

export function Login() {
  const { login } = useContext(AuthContext)
  const navigate = useNavigate()
  const { state } = useLocation()

  return (
    <>
      {state?.created && <p className="notice" role="status">Account created. Log in to continue.</p>}
      <AuthForm
        title="Log in"
        fields={FIELDS}
        submitLabel="Log in"
        onSubmit={async ({ email, password }) => {
          await login(email, password)
          navigate('/')
        }}
        footer={<Link to="/signup">Sign up</Link>}
      />
    </>
  )
}
