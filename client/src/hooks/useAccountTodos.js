import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as api from '../lib/api'
import { createSaveQueue } from '../lib/saveQueue'
import { emptyData, normalizeData } from '../lib/todos'

export function useAccountTodos(token, onUnauthorized) {
  const [data, setData] = useState(emptyData)
  const [status, setStatus] = useState('loading')
  const [save, setSave] = useState({ state: 'saved' })
  const [attempt, setAttempt] = useState(0)
  const latest = useRef(data)

  const queue = useMemo(
    () =>
      createSaveQueue(
        (next) => api.saveData(next, token),
        (next) => {
          if (next.error?.response?.status === 401) onUnauthorized()
          else setSave(next)
        }
      ),
    [token, onUnauthorized]
  )

  useEffect(() => {
    let cancelled = false
    setStatus('loading')
    api
      .fetchData(token)
      .then((loaded) => {
        if (cancelled) return
        latest.current = normalizeData(loaded)
        setData(latest.current)
        setStatus('ready')
      })
      .catch((error) => {
        if (cancelled) return
        if (error.response?.status === 401) onUnauthorized()
        else setStatus('error')
      })
    return () => {
      cancelled = true
    }
  }, [token, onUnauthorized, attempt])

  const update = useCallback(
    (change) => {
      latest.current = change(latest.current)
      setData(latest.current)
      queue.push(latest.current)
    },
    [queue]
  )

  // Warn before closing the tab while changes have not reached the server.
  useEffect(() => {
    if (save.state === 'saved') return undefined
    const warn = (event) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [save.state])

  return {
    data,
    update,
    status,
    reload: () => setAttempt((n) => n + 1),
    saveError: save.state === 'failed' ? 'Your latest changes are not saved.' : '',
    retrySave: () => queue.retry()
  }
}
