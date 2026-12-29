import { useState } from 'react'
import { MAX_TASK_LENGTH, validateTask } from '../lib/todos'

export function AddTodoForm({ todos, listId, listName, onAdd, inputRef }) {
  const [text, setText] = useState('')
  const [error, setError] = useState('')

  const submit = (event) => {
    event.preventDefault()
    const problem = validateTask(todos, text, listId)
    setError(problem)
    if (!problem) {
      onAdd(text.trim())
      setText('')
    }
    inputRef.current?.focus()
  }

  return (
    <form className="add-form" onSubmit={submit} noValidate>
      <label htmlFor="new-task" className="visually-hidden">New task in {listName}</label>
      <input
        id="new-task"
        ref={inputRef}
        type="text"
        value={text}
        maxLength={MAX_TASK_LENGTH}
        placeholder={`Add a task to ${listName}`}
        autoComplete="off"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'new-task-error' : undefined}
        onChange={(event) => {
          setText(event.target.value)
          setError('')
        }}
      />
      <button type="submit" className="main-button">Add</button>
      {error && <p id="new-task-error" className="field-error" role="alert">{error}</p>}
    </form>
  )
}
