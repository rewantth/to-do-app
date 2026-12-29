import { useEffect, useRef, useState } from 'react'
import { ALL, INBOX, MAX_LIST_NAME_LENGTH, todosInView, validateListName } from '../lib/todos'

function NameForm({ label, submitLabel, initial = '', lists, ignoreId, onSubmit, onCancel }) {
  const [name, setName] = useState(initial)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  useEffect(() => inputRef.current.focus(), [])

  const submit = (event) => {
    event.preventDefault()
    const problem = validateListName(lists, name, ignoreId)
    if (problem) {
      setError(problem)
      inputRef.current.focus()
      return
    }
    onSubmit(name.trim())
  }

  return (
    <form
      className="edit-form list-form"
      onSubmit={submit}
      onKeyDown={(event) => event.key === 'Escape' && onCancel()}
      noValidate
    >
      <input
        ref={inputRef}
        type="text"
        aria-label={label}
        placeholder={label}
        value={name}
        maxLength={MAX_LIST_NAME_LENGTH}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'list-name-error' : undefined}
        onChange={(event) => {
          setName(event.target.value)
          setError('')
        }}
      />
      <button type="submit" className="main-button">{submitLabel}</button>
      <button type="button" className="ghost-button" onClick={onCancel}>Cancel</button>
      {error && <p id="list-name-error" className="field-error" role="alert">{error}</p>}
    </form>
  )
}

export function ListBar({ lists, todos, view, onSelect, onCreate, onRename, onDelete }) {
  const [mode, setMode] = useState(null)
  const barRef = useRef(null)
  const restoreFocus = useRef(false)
  const current = lists.find((list) => list._id === view)

  // After a form closes, put focus on the selected list.
  useEffect(() => {
    if (mode === null && restoreFocus.current) {
      restoreFocus.current = false
      barRef.current.querySelector('[aria-pressed="true"]')?.focus()
    }
  })

  const close = () => {
    restoreFocus.current = true
    setMode(null)
  }

  const options = [{ _id: ALL, name: 'All lists' }, { _id: INBOX, name: 'Inbox' }, ...lists]
  const openCount = (id) => todosInView(todos, id).filter((todo) => !todo.isCompleted).length

  return (
    <div className="list-bar" ref={barRef}>
      <div className="chips" role="group" aria-label="Lists">
        {options.map((list) => (
          <button
            key={list._id ?? 'inbox'}
            type="button"
            className="filter-button"
            aria-pressed={view === list._id}
            onClick={() => {
              setMode(null)
              onSelect(list._id)
            }}
          >
            {list.name} <span className="count">{openCount(list._id)}</span>
          </button>
        ))}
      </div>

      {mode === null && (
        <div className="list-actions">
          <button type="button" className="ghost-button" onClick={() => setMode('create')}>
            New list
          </button>
          {current && (
            <>
              <button type="button" className="ghost-button" onClick={() => setMode('rename')}>
                Rename list
              </button>
              <button
                type="button"
                className="ghost-button"
                onClick={() => {
                  restoreFocus.current = true
                  onDelete(current)
                }}
              >
                Delete list
              </button>
            </>
          )}
        </div>
      )}
      {mode === 'create' && (
        <NameForm
          label="New list name"
          submitLabel="Create"
          lists={lists}
          onCancel={close}
          onSubmit={(name) => {
            onCreate(name)
            close()
          }}
        />
      )}
      {mode === 'rename' && current && (
        <NameForm
          key={current._id}
          label="List name"
          submitLabel="Rename"
          initial={current.name}
          lists={lists}
          ignoreId={current._id}
          onCancel={close}
          onSubmit={(name) => {
            onRename(current, name)
            close()
          }}
        />
      )}
    </div>
  )
}
