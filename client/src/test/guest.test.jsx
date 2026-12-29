import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { ThemeProvider } from '../context/theme'
import { GuestPage } from '../pages/GuestPage'

function open() {
  const view = render(
    <MemoryRouter>
      <ThemeProvider>
        <GuestPage />
      </ThemeProvider>
    </MemoryRouter>
  )
  return { ...view, user: userEvent.setup() }
}

const add = (user, task) =>
  user.type(screen.getByRole('textbox', { name: /new task/i }), `${task}{Enter}`)
const checkbox = (name) => screen.getByRole('checkbox', { name })
const press = (user, name) => user.click(screen.getByRole('button', { name }))

describe('guest tasks', () => {
  it('adds tasks and keeps them after a reload', async () => {
    const first = open()
    await add(first.user, 'Buy milk')
    first.unmount()
    open()
    expect(checkbox('Buy milk')).not.toBeChecked()
  })

  it('explains why a task was not added', async () => {
    const { user } = open()
    await press(user, 'Add')
    expect(screen.getByRole('alert')).toHaveTextContent('cannot be empty')
  })

  it('edits with the keyboard, and Escape cancels', async () => {
    const { user } = open()
    await add(user, 'Buy milk')

    await press(user, 'Edit Buy milk')
    await user.keyboard('Buy bread{Escape}')
    expect(checkbox('Buy milk')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Edit Buy milk' })).toHaveFocus()

    await user.keyboard('{Enter}')
    await user.keyboard('Buy bread{Enter}')
    expect(checkbox('Buy bread')).toBeInTheDocument()
  })

  it('filters and clears completed tasks', async () => {
    const { user } = open()
    await add(user, 'One')
    await add(user, 'Two')
    await user.click(checkbox('One'))

    await press(user, 'Active 1')
    expect(screen.queryByRole('checkbox', { name: 'One' })).not.toBeInTheDocument()
    await press(user, 'Completed 1')
    expect(checkbox('One')).toBeChecked()

    await press(user, 'Clear completed')
    await press(user, 'All 1')
    expect(screen.getAllByRole('checkbox')).toHaveLength(1)
  })

  it('moves focus to the next task after a delete', async () => {
    const { user } = open()
    await add(user, 'One')
    await add(user, 'Two')
    await press(user, 'Delete One')
    expect(checkbox('Two')).toHaveFocus()
    await press(user, 'Delete Two')
    expect(screen.getByRole('textbox', { name: /new task/i })).toHaveFocus()
  })

  it('groups tasks into lists and moves them to the Inbox when a list is deleted', async () => {
    const { user } = open()
    await add(user, 'Loose task')
    await press(user, 'New list')
    await user.keyboard('Work{Enter}')
    await add(user, 'Write report')

    expect(screen.queryByRole('checkbox', { name: 'Loose task' })).not.toBeInTheDocument()
    await press(user, 'All lists 2')
    expect(screen.getAllByRole('checkbox')).toHaveLength(2)

    await press(user, 'Work 1')
    await press(user, 'Delete list')
    expect(screen.getByRole('button', { name: 'Inbox 2' })).toBeInTheDocument()
  })

  it('shows completed work in the progress view', async () => {
    const { user } = open()
    await add(user, 'One')
    await user.click(checkbox('One'))
    await press(user, 'Clear completed')
    await press(user, 'Progress')

    expect(screen.getByText('Done today').nextSibling).toHaveTextContent('1')
    expect(screen.getByText('1 task completed in the last 14 days')).toBeInTheDocument()
    const inbox = screen.getByRole('row', { name: /inbox/i })
    expect(within(inbox).getAllByRole('cell').at(-1)).toHaveTextContent('1')
  })
})
