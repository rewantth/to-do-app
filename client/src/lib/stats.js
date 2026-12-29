import { INBOX } from './todos'

// Days are the user's local calendar days.
export function dayKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

// Stepping the date number, not subtracting 24 hours, stays correct across
// daylight saving changes.
const daysBefore = (date, count) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() - count)

function countByDay(log) {
  const counts = new Map()
  for (const entry of log) {
    const key = dayKey(new Date(entry.completedAt))
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  return counts
}

export function completionsByDay(log, days = 14, now = new Date()) {
  const counts = countByDay(log)
  return Array.from({ length: days }, (_, index) => {
    const date = daysBefore(now, days - 1 - index)
    return { key: dayKey(date), date, count: counts.get(dayKey(date)) ?? 0 }
  })
}

// Consecutive days with at least one completion. A streak that reached
// yesterday is still alive until today ends.
export function currentStreak(log, now = new Date()) {
  const counts = countByDay(log)
  let offset = counts.has(dayKey(now)) ? 0 : 1
  let streak = 0
  while (counts.has(dayKey(daysBefore(now, offset)))) {
    streak += 1
    offset += 1
  }
  return streak
}

export function summarize(log, now = new Date()) {
  const week = completionsByDay(log, 7, now)
  return {
    today: week[6].count,
    week: week.reduce((sum, day) => sum + day.count, 0),
    streak: currentStreak(log, now)
  }
}

export function listStats({ lists, todos, log }, now = new Date()) {
  const weekStart = daysBefore(now, 6)
  return [{ _id: INBOX, name: 'Inbox' }, ...lists].map((list) => {
    const mine = todos.filter((todo) => todo.listId === list._id)
    const done = mine.filter((todo) => todo.isCompleted).length
    return {
      id: list._id,
      name: list.name,
      open: mine.length - done,
      done,
      percent: mine.length ? Math.round((done / mine.length) * 100) : null,
      week: log.filter(
        (entry) => entry.listId === list._id && new Date(entry.completedAt) >= weekStart
      ).length
    }
  })
}
