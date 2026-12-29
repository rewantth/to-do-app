import { describe, expect, it } from 'vitest'
import { completionsByDay, currentStreak, listStats, summarize } from '../lib/stats'

// Local time on purpose: the statistics follow the user's calendar.
const at = (day, hour = 12) => new Date(2026, 2, day, hour)
const done = (day, listId = null, hour) => ({
  todoId: `${day}-${hour}`,
  listId,
  completedAt: at(day, hour).toISOString()
})
const now = at(10, 18)

describe('statistics', () => {
  it('counts completions per local day, including days with none', () => {
    const days = completionsByDay([done(10, null, 0), done(10, null, 23), done(8)], 3, now)
    expect(days.map((day) => [day.key, day.count])).toEqual([
      ['2026-03-08', 1],
      ['2026-03-09', 0],
      ['2026-03-10', 2]
    ])
  })

  it('keeps a streak alive until the end of today', () => {
    expect(currentStreak([done(8), done(9)], now)).toBe(2)
    expect(currentStreak([done(8), done(9), done(10)], now)).toBe(3)
    expect(currentStreak([done(8)], now)).toBe(0)
    expect(currentStreak([], now)).toBe(0)
  })

  it('totals today and the last seven days', () => {
    expect(summarize([done(3), done(4), done(10)], now)).toEqual({ today: 1, week: 2, streak: 1 })
  })

  it('reports each list separately', () => {
    const rows = listStats(
      {
        lists: [{ _id: 'w', name: 'Work' }],
        todos: [
          { listId: 'w', isCompleted: true },
          { listId: 'w', isCompleted: false },
          { listId: 'w', isCompleted: false }
        ],
        log: [done(10, 'w'), done(1, 'w')]
      },
      now
    )
    expect(rows).toEqual([
      { id: null, name: 'Inbox', open: 0, done: 0, percent: null, week: 0 },
      { id: 'w', name: 'Work', open: 2, done: 1, percent: 33, week: 1 }
    ])
  })
})
