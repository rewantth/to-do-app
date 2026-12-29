import { useCallback, useEffect, useRef, useState } from 'react'
import { GUEST_KEY, loadGuestData, saveGuestData } from '../lib/storage'

export function useGuestTodos() {
  const [data, setData] = useState(loadGuestData)
  const [saveFailed, setSaveFailed] = useState(false)
  const latest = useRef(data)

  const update = useCallback((change) => {
    latest.current = change(latest.current)
    setData(latest.current)
    setSaveFailed(!saveGuestData(latest.current))
  }, [])

  // Pick up changes made in another tab.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key !== GUEST_KEY && event.key !== null) return
      latest.current = loadGuestData()
      setData(latest.current)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  return {
    data,
    update,
    saveError: saveFailed ? 'Your browser blocked saving. Changes will be lost on reload.' : ''
  }
}
