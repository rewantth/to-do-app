const LIMITS = { task: 200, listName: 40, lists: 50, todos: 2000, log: 2000, name: 100, email: 254 }

class InvalidInput extends Error {}

const isId = (value) => typeof value === 'string' && /^[a-f0-9]{24}$/i.test(value)

function check(condition, message) {
  if (!condition) throw new InvalidInput(message)
}

const isText = (value, max) =>
  typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max

function list(value, max, name) {
  check(Array.isArray(value), `${name} must be an array`)
  check(value.length <= max, `${name} can hold at most ${max} items`)
  check(value.every((item) => item && typeof item === 'object'), `${name} has an invalid item`)
  return value
}

const optionalId = (value) => (isId(value) ? value : null)

function parseLists(value) {
  return list(value, LIMITS.lists, 'lists').map((item) => {
    check(isText(item.name, LIMITS.listName), 'Every list needs a name')
    check(isId(item._id), 'Every list needs an id')
    return { _id: item._id, name: item.name.trim() }
  })
}

function parseTodos(value) {
  return list(value, LIMITS.todos, 'todos').map((item) => {
    check(isText(item.task, LIMITS.task), `Tasks need 1 to ${LIMITS.task} characters`)
    const todo = {
      task: item.task.trim(),
      isCompleted: item.isCompleted === true,
      listId: optionalId(item.listId)
    }
    // Without a valid id MongoDB creates one.
    if (isId(item._id)) todo._id = item._id
    return todo
  })
}

function parseLog(value) {
  return list(value, LIMITS.log, 'completionLog').map((item) => {
    check(isId(item.todoId), 'Every log entry needs a task id')
    check(
      typeof item.completedAt === 'string' && !Number.isNaN(Date.parse(item.completedAt)),
      'Every log entry needs a date'
    )
    return {
      todoId: item.todoId,
      listId: optionalId(item.listId),
      completedAt: new Date(item.completedAt)
    }
  })
}

// Only the parts present in the body are returned, so a client that sends just
// the tasks leaves lists and history as they were.
function parseSave(body) {
  const update = { todos: parseTodos(body?.todos) }
  if (body.lists !== undefined) update.lists = parseLists(body.lists)
  if (body.completionLog !== undefined) update.completionLog = parseLog(body.completionLog)
  return update
}

function parsePassword(password) {
  check(typeof password === 'string', 'Password is required.')
  check(password.length > 8, 'Password must be longer than 8 characters.')
  // bcrypt ignores everything after 72 bytes.
  check(Buffer.byteLength(password) <= 72, 'Password must be at most 72 bytes.')
  check(/\d/.test(password), 'Password must include at least one number.')
  check(/[a-z]/.test(password), 'Password must include at least one lowercase letter.')
  check(/[A-Z]/.test(password), 'Password must include at least one uppercase letter.')
  check(/[!@#$%^&*(),.?":{}|<>]/.test(password), 'Password must include a special character.')
  check(!/\s/.test(password), 'Password cannot contain spaces.')
  return password
}

function parseSignup(body) {
  const { firstname, lastname, email, password } = body ?? {}
  check(isText(firstname, LIMITS.name), 'First name is required.')
  check(isText(lastname, LIMITS.name), 'Last name is required.')
  check(isText(email, LIMITS.email) && /^\S+@\S+$/.test(email.trim()), 'A valid email is required.')
  return {
    firstname: firstname.trim(),
    lastname: lastname.trim(),
    email: email.trim(),
    password: parsePassword(password)
  }
}

module.exports = { InvalidInput, parseSave, parseSignup }
