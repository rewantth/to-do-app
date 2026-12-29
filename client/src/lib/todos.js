export const MAX_TASK_LENGTH = 200
export const MAX_LIST_NAME_LENGTH = 40
export const MAX_LISTS = 50
export const MAX_LOG_ENTRIES = 2000

// A task or log entry with listId null belongs to the Inbox. ALL is only a
// view, never stored.
export const ALL = 'all'
export const INBOX = null

export const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' }
]

export const emptyData = () => ({ lists: [], todos: [], log: [] })

// 24 hex characters, so the server can keep it as a MongoDB _id.
export function newId() {
  const bytes = crypto.getRandomValues(new Uint8Array(12))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '')
const array = (value) => (Array.isArray(value) ? value : [])

// Cleans data read from storage or the server: drops blank or broken entries,
// fills in missing ids and flags, and moves orphaned tasks to the Inbox.
export function normalizeData(value) {
  const lists = array(value?.lists)
    .map((list) => ({
      _id: typeof list?._id === 'string' ? list._id : newId(),
      name: text(list?.name, MAX_LIST_NAME_LENGTH)
    }))
    .filter((list) => list.name)
  const known = new Set(lists.map((list) => list._id))
  const listId = (id) => (known.has(id) ? id : INBOX)

  const todos = array(value?.todos)
    .filter((todo) => text(todo?.task, MAX_TASK_LENGTH))
    .map((todo) => ({
      _id: typeof todo._id === 'string' ? todo._id : newId(),
      task: text(todo.task, MAX_TASK_LENGTH),
      isCompleted: todo.isCompleted === true,
      listId: listId(todo.listId)
    }))

  const log = array(value?.log)
    .filter((entry) => entry?.todoId && !Number.isNaN(Date.parse(entry.completedAt)))
    .map((entry) => ({
      todoId: String(entry.todoId),
      listId: listId(entry.listId),
      completedAt: new Date(entry.completedAt).toISOString()
    }))

  return { lists, todos, log }
}

export function todosInView(todos, view) {
  return view === ALL ? todos : todos.filter((todo) => todo.listId === view)
}

export function filterTodos(todos, filter) {
  if (filter === 'active') return todos.filter((todo) => !todo.isCompleted)
  if (filter === 'completed') return todos.filter((todo) => todo.isCompleted)
  return todos
}

export const listName = (lists, id) => lists.find((list) => list._id === id)?.name ?? 'Inbox'

// The validators return a message when the text cannot be used, otherwise ''.
export function validateTask(todos, value, listId, ignoreId) {
  const task = value.trim()
  if (!task) return 'A task cannot be empty.'
  const duplicate = todos.some(
    (todo) =>
      todo._id !== ignoreId && todo.listId === listId && !todo.isCompleted && todo.task === task
  )
  return duplicate ? 'That task is already on this list.' : ''
}

export function validateListName(lists, value, ignoreId) {
  const name = value.trim()
  if (!name) return 'A list needs a name.'
  const taken = ['inbox', 'all lists', ...lists.filter((l) => l._id !== ignoreId).map((l) => l.name.toLowerCase())]
  if (taken.includes(name.toLowerCase())) return 'You already have a list with that name.'
  if (!ignoreId && lists.length >= MAX_LISTS) return `You can have up to ${MAX_LISTS} lists.`
  return ''
}

export const addTodo = (data, task, listId = INBOX) => ({
  ...data,
  todos: [...data.todos, { _id: newId(), task: task.trim(), isCompleted: false, listId }]
})

export const editTodo = (data, id, changes) => ({
  ...data,
  todos: data.todos.map((todo) => (todo._id === id ? { ...todo, ...changes } : todo)),
  log:
    'listId' in changes
      ? data.log.map((entry) =>
          entry.todoId === id ? { ...entry, listId: changes.listId } : entry
        )
      : data.log
})

// Completing a task records when it happened. Reopening it removes the record.
export function toggleTodo(data, id, now = new Date()) {
  const target = data.todos.find((todo) => todo._id === id)
  if (!target) return data
  const isCompleted = !target.isCompleted
  const others = data.log.filter((entry) => entry.todoId !== id)
  const log = isCompleted
    ? [...others, { todoId: id, listId: target.listId, completedAt: now.toISOString() }].slice(
        -MAX_LOG_ENTRIES
      )
    : others
  return {
    ...data,
    todos: data.todos.map((todo) => (todo._id === id ? { ...todo, isCompleted } : todo)),
    log
  }
}

// Deleting and clearing keep the log, so finished work still counts.
export const removeTodo = (data, id) => ({
  ...data,
  todos: data.todos.filter((todo) => todo._id !== id)
})

export const clearCompleted = (data, view = ALL) => ({
  ...data,
  todos: data.todos.filter(
    (todo) => !todo.isCompleted || (view !== ALL && todo.listId !== view)
  )
})

export const addList = (data, name, id = newId()) => ({
  ...data,
  lists: [...data.lists, { _id: id, name: name.trim() }]
})

export const renameList = (data, id, name) => ({
  ...data,
  lists: data.lists.map((list) => (list._id === id ? { ...list, name: name.trim() } : list))
})

// Tasks on a deleted list move to the Inbox.
export function deleteList(data, id) {
  const move = (item) => (item.listId === id ? { ...item, listId: INBOX } : item)
  return {
    lists: data.lists.filter((list) => list._id !== id),
    todos: data.todos.map(move),
    log: data.log.map(move)
  }
}
