import { useContext } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthContext } from './context/auth'
import { AccountPage } from './pages/AccountPage'
import { GuestPage } from './pages/GuestPage'
import { LandingPage } from './pages/LandingPage'
import { Login } from './pages/Login'
import { Signup } from './pages/Signup'

function Root() {
  const { status, retry, logout } = useContext(AuthContext)

  if (status === 'loading') {
    return <p className="page-message" role="status">Loading...</p>
  }
  if (status === 'unreachable') {
    return (
      <main className="page-message">
        <p role="alert">Could not reach the server.</p>
        <div className="button-row">
          <button type="button" className="main-button" onClick={retry}>Try again</button>
          <button type="button" className="ghost-button" onClick={logout}>Log out</button>
        </div>
      </main>
    )
  }
  return status === 'in' ? <AccountPage /> : <LandingPage />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Root />} />
      <Route path="/guest" element={<GuestPage />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
