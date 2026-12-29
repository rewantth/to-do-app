import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthContext } from '../context/auth'
import { ThemeProvider } from '../context/theme'
import * as api from '../lib/api'
import { AccountPage } from '../pages/AccountPage'

vi.mock('../lib/api')

const logout = vi.fn()

function open() {
  render(
    <MemoryRouter>
      <ThemeProvider>
        <AuthContext.Provider value={{ user: { firstname: 'Ada', lastname: 'L' }, token: 't', logout }}>
          <AccountPage />
        </AuthContext.Provider>
      </ThemeProvider>
    </MemoryRouter>
  )
  return userEvent.setup()
}

const stored = { lists: [], todos: [{ _id: '1'.repeat(24), task: 'From server' }], log: [] }

beforeEach(() => {
  vi.resetAllMocks()
  api.fetchData.mockResolvedValue(stored)
  api.saveData.mockResolvedValue()
})

describe('account tasks', () => {
  it('loads the stored tasks and saves a change', async () => {
    const user = open()
    await user.click(await screen.findByRole('checkbox', { name: 'From server' }))

    const [data, token] = api.saveData.mock.calls[0]
    expect(token).toBe('t')
    expect(data.todos[0].isCompleted).toBe(true)
    expect(data.log).toHaveLength(1)
  })

  it('says when a save fails and can retry', async () => {
    api.saveData.mockRejectedValueOnce(new Error('offline'))
    const user = open()
    await user.click(await screen.findByRole('checkbox', { name: 'From server' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('not saved')

    await user.click(screen.getByRole('button', { name: 'Retry' }))
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
    expect(api.saveData).toHaveBeenCalledTimes(2)
  })

  it('offers no editing when the tasks could not be loaded', async () => {
    api.fetchData.mockRejectedValue(new Error('offline'))
    open()
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load')
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('logs out when the session has expired', async () => {
    api.fetchData.mockRejectedValue({ response: { status: 401 } })
    open()
    await waitFor(() => expect(logout).toHaveBeenCalled())
  })
})
