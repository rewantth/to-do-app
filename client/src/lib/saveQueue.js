// The API replaces the whole list on every save, so overlapping requests could
// finish out of order and restore stale data. This sends one request at a time
// and only ever queues the newest list.
export function createSaveQueue(save, onChange) {
  let pending = null
  let running = false

  async function drain() {
    running = true
    while (pending) {
      const data = pending
      pending = null
      onChange({ state: 'saving' })
      try {
        await save(data)
        if (!pending) onChange({ state: 'saved' })
      } catch (error) {
        // Keep the unsent list so retry() can send it again.
        pending = pending || data
        running = false
        onChange({ state: 'failed', error })
        return
      }
    }
    running = false
  }

  return {
    push(data) {
      pending = data
      if (!running) drain()
    },
    retry() {
      if (!running) drain()
    }
  }
}
