import axios from 'axios'

const baseURL =
  import.meta.env.VITE_API_URL || import.meta.env.REACT_APP_API_URL || 'http://localhost:5000'

const http = axios.create({ baseURL, timeout: 15000 })

const bearer = (token) => ({ headers: { Authorization: `Bearer ${token}` } })

export const login = async (email, password) =>
  (await http.post('/auth/login', { email, password })).data.authToken

export const signup = async (details) => (await http.post('/auth/signup', details)).data

export const verify = async (token) => (await http.get('/auth/verify', bearer(token))).data

export const fetchData = async (token) => {
  const { lists, todos, completionLog } = (await http.get('/api/todos', bearer(token))).data
  return { lists, todos, log: completionLog }
}

export const saveData = async ({ lists, todos, log }, token) => {
  await http.put('/api/save-todos', { lists, todos, completionLog: log }, bearer(token))
}

export const errorMessage = (error) =>
  error.response?.data?.message || 'Could not reach the server. Check your connection and try again.'
