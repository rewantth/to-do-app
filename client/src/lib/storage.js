import { emptyData, normalizeData } from './todos'

export const GUEST_KEY = 'todo.guest'

export function loadGuestData() {
  try {
    return normalizeData(JSON.parse(localStorage.getItem(GUEST_KEY)))
  } catch {
    return emptyData()
  }
}

// Returns false when the browser refuses the write (private mode, full quota).
export function saveGuestData(data) {
  try {
    localStorage.setItem(GUEST_KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}
