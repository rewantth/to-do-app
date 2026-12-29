import { describe, expect, it, vi } from 'vitest'
import { createSaveQueue } from '../lib/saveQueue'

const flush = () => new Promise((resolve) => setTimeout(resolve))

describe('save queue', () => {
  it('sends one request at a time and skips out of date lists', async () => {
    const sent = []
    const finish = []
    const queue = createSaveQueue(
      (value) => new Promise((resolve) => {
        sent.push(value)
        finish.push(resolve)
      }),
      () => {}
    )

    queue.push('first')
    queue.push('second')
    queue.push('third')
    expect(sent).toEqual(['first'])

    finish[0]()
    await flush()
    expect(sent).toEqual(['first', 'third'])
  })

  it('reports a failure and sends the same data again on retry', async () => {
    const save = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue()
    const states = []
    const queue = createSaveQueue(save, ({ state }) => states.push(state))

    queue.push('data')
    await flush()
    expect(states).toEqual(['saving', 'failed'])

    queue.retry()
    await flush()
    expect(save.mock.calls).toEqual([['data'], ['data']])
    expect(states.at(-1)).toBe('saved')
  })
})
