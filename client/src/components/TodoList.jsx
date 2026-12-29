import { useEffect, useRef, useState } from 'react'
import * as model from '../lib/todos'
import { AddTodoForm } from './AddTodoForm'
import { TodoItem } from './TodoItem'

const EMPTY = {
  all: 'No tasks here yet. Add one above.',
  active: 'Nothing left to do.',
  completed: 'No completed tasks.'
}

const plural = (count) => `${count} ${count === 1 ? 'task' : 'tasks'}`

export function TodoList({ data, update, view, announce }) {
  const { lists, todos } = data
  const [filter, setFilter] = useState('all')
  const listRef = useRef(null)
  const addInputRef = useRef(null)
  const focusIndex = useRef(null)

  const inView = model.todosInView(todos, view)
  const visible = model.filterTodos(inView, filter)
  const activeCount = model.filterTodos(inView, 'active').length
  const completedCount = inView.length - activeCount
  const addTarget = view === model.ALL ? model.INBOX : view

  // When the focused row leaves the list, move focus to the row that took its
  // place so keyboard users are not dropped back to the top of the page.
  useEffect(() => {
    if (focusIndex.current === null) return
    const rows = listRef.current?.querySelectorAll('input[type="checkbox"]') ?? []
    const target = rows[Math.min(focusIndex.current, rows.length - 1)] ?? addInputRef.current
    focusIndex.current = null
    target?.focus()
  }, [todos])

  const indexOf = (todo) => visible.findIndex((item) => item._id === todo._id)

  const add = (task) => {
    update((current) => model.addTodo(current, task, addTarget))
    // A new task is active, so the Completed filter would hide it.
    if (filter === 'completed') setFilter('all')
    announce(`Added ${task}`)
  }

  const toggle = (todo) => {
    if (filter !== 'all') focusIndex.current = indexOf(todo)
    update((current) => model.toggleTodo(current, todo._id))
    announce(`${todo.task} marked ${todo.isCompleted ? 'active' : 'completed'}`)
  }

  const edit = (todo, changes) => {
    if ('listId' in changes && view !== model.ALL) focusIndex.current = indexOf(todo)
    update((current) => model.editTodo(current, todo._id, changes))
    announce(`Saved ${changes.task}`)
  }

  const remove = (todo) => {
    focusIndex.current = indexOf(todo)
    update((current) => model.removeTodo(current, todo._id))
    announce(`Deleted ${todo.task}`)
  }

  const clear = () => {
    update((current) => model.clearCompleted(current, view))
    announce(`Cleared ${plural(completedCount)}`)
    addInputRef.current?.focus()
  }

  const counts = { all: inView.length, active: activeCount, completed: completedCount }

  return (
    <div className="card">
      <AddTodoForm
        key={view ?? 'inbox'}
        todos={todos}
        listId={addTarget}
        listName={model.listName(lists, addTarget)}
        onAdd={add}
        inputRef={addInputRef}
      />

      <div className="chips filters" role="group" aria-label="Filter tasks">
        {model.FILTERS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            className="filter-button"
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
          >
            {label} <span className="count">{counts[id]}</span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="empty">{EMPTY[filter]}</p>
      ) : (
        <ul className="todo-list" ref={listRef}>
          {visible.map((todo) => (
            <TodoItem
              key={todo._id}
              todo={todo}
              todos={todos}
              lists={lists}
              showList={view === model.ALL && lists.length > 0}
              onToggle={toggle}
              onEdit={edit}
              onDelete={remove}
            />
          ))}
        </ul>
      )}

      <div className="list-footer">
        <span>{plural(activeCount)} left</span>
        <button
          type="button"
          className="ghost-button"
          onClick={clear}
          disabled={completedCount === 0}
        >
          Clear completed
        </button>
      </div>
    </div>
  )
}
