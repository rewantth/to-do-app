import { useEffect, useRef, useState } from 'react'
import { INBOX, listName, MAX_TASK_LENGTH, validateTask } from '../lib/todos'
import { DeleteIcon, EditIcon } from './icons'

export function TodoItem({ todo, todos, lists, showList, onToggle, onEdit, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const [draftList, setDraftList] = useState(INBOX)
  const [error, setError] = useState('')
  const inputRef = useRef(null)
  const editButtonRef = useRef(null)
  const restoreFocus = useRef(false)

  useEffect(() => {
    if (editing) {
      inputRef.current.focus()
      inputRef.current.select()
    } else if (restoreFocus.current) {
      restoreFocus.current = false
      editButtonRef.current.focus()
    }
  }, [editing])

  const start = () => {
    setDraft(todo.task)
    setDraftList(todo.listId)
    setError('')
    setEditing(true)
  }

  const stop = () => {
    restoreFocus.current = true
    setEditing(false)
  }

  const submit = (event) => {
    event.preventDefault()
    const task = draft.trim()
    const moved = draftList !== todo.listId
    if (task !== todo.task || moved) {
      const problem = validateTask(todos, draft, draftList, todo._id)
      if (problem) {
        setError(problem)
        inputRef.current.focus()
        return
      }
      onEdit(todo, moved ? { task, listId: draftList } : { task })
    }
    stop()
  }

  if (editing) {
    return (
      <li className="todo-item" data-id={todo._id}>
        <form
          className="edit-form"
          onSubmit={submit}
          onKeyDown={(event) => event.key === 'Escape' && stop()}
          noValidate
        >
          <input
            ref={inputRef}
            type="text"
            value={draft}
            maxLength={MAX_TASK_LENGTH}
            aria-label={`Edit task: ${todo.task}`}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `error-${todo._id}` : undefined}
            onChange={(event) => {
              setDraft(event.target.value)
              setError('')
            }}
          />
          {lists.length > 0 && (
            <select
              aria-label="List"
              value={draftList ?? ''}
              onChange={(event) => setDraftList(event.target.value || INBOX)}
            >
              <option value="">Inbox</option>
              {lists.map((list) => (
                <option key={list._id} value={list._id}>{list.name}</option>
              ))}
            </select>
          )}
          <button type="submit" className="main-button">Save</button>
          <button type="button" className="ghost-button" onClick={stop}>Cancel</button>
          {error && <p id={`error-${todo._id}`} className="field-error" role="alert">{error}</p>}
        </form>
      </li>
    )
  }

  return (
    <li className="todo-item" data-id={todo._id}>
      <label className="todo-label">
        <input type="checkbox" checked={todo.isCompleted} onChange={() => onToggle(todo)} />
        <span className="todo-text" onDoubleClick={start}>{todo.task}</span>
      </label>
      {showList && <span className="list-tag">{listName(lists, todo.listId)}</span>}
      <button
        type="button"
        ref={editButtonRef}
        className="icon-button"
        aria-label={`Edit ${todo.task}`}
        title="Edit"
        onClick={start}
      >
        <EditIcon />
      </button>
      <button
        type="button"
        className="icon-button"
        aria-label={`Delete ${todo.task}`}
        title="Delete"
        onClick={() => onDelete(todo)}
      >
        <DeleteIcon />
      </button>
    </li>
  )
}
