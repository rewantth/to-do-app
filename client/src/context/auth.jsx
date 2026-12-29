import { createContext, useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import * as api from '../lib/api'

export const AuthContext = createContext(null)

const TOKEN_KEY = 'authToken'

export function AuthProvider({ children }) {
  const [state, setState] = useState(() => ({
    status: localStorage.getItem(TOKEN_KEY) ? 'loading' : 'out',
    user: null,
    token: null
  }))
  const navigate = useNavigate()

  const authenticate = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) {
      setState({ status: 'out', user: null, token: null })
      return
    }
    try {
      const user = await api.verify(token)
      setState({ status: 'in', user, token })
    } catch (error) {
      // Only throw the token away when the server says it is bad. A network
      // error should not sign the user out.
      if (error.response?.status === 401) {
        localStorage.removeItem(TOKEN_KEY)
        setState({ status: 'out', user: null, token: null })
      } else {
        setState({ status: 'unreachable', user: null, token: null })
      }
    }
  }, [])

  useEffect(() => {
    authenticate()
  }, [authenticate])

  const login = async (email, password) => {
    const token = await api.login(email, password)
    localStorage.setItem(TOKEN_KEY, token)
    await authenticate()
  }

  const retry = () => {
    setState({ status: 'loading', user: null, token: null })
    authenticate()
  }

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setState({ status: 'out', user: null, token: null })
    navigate('/login')
  }, [navigate])

  return (
    <AuthContext.Provider value={{ ...state, login, logout, retry }}>
      {children}
    </AuthContext.Provider>
  )
}
