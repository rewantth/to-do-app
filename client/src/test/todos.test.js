import { describe, expect, it } from 'vitest'
import * as model from '../lib/todos'

const WORK = 'a'.repeat(24)

function sample() {
  let data = model.addList(model.emptyData(), 'Work', WORK)
  data = model.addTodo(data, 'Buy milk')
  return model.addTodo(data, 'Write report', WORK)
}

describe('normalizeData', () => {
  it('copes with missing or broken input', () => {
    for (const value of [null, undefined, 'x', [], {}]) {
      expect(model.normalizeData(value)).toEqual(model.emptyData())
    }
  })

  it('reads tasks saved before lists existed', () => {
    const { todos } = model.normalizeData({
      todos: [{ _id: '1', task: 'Old task' }, { task: '   ' }, null]
    })
    expect(todos).toEqual([{ _id: '1', task: 'Old task', isCompleted: false, listId: null }])
  })

  it('moves tasks from an unknown list to the Inbox', () => {
    const { todos } = model.normalizeData({ todos: [{ task: 'x', listId: 'gone' }] })
    expect(todos[0].listId).toBeNull()
  })
})

describe('tasks', () => {
  it('rejects empty text and an open duplicate on the same list', () => {
    const { todos } = sample()
    expect(model.validateTask(todos, '  ', null)).toMatch(/empty/)
    expect(model.validateTask(todos, 'Buy milk', null)).toMatch(/already/)
    expect(model.validateTask(todos, 'Buy milk', WORK)).toBe('')
  })

  it('records a completion and removes it when the task is reopened', () => {
    const data = sample()
    const id = data.todos[1]._id
    const done = model.toggleTodo(data, id, new Date('2026-03-01T10:00:00Z'))
    expect(done.log).toEqual([{ todoId: id, listId: WORK, completedAt: '2026-03-01T10:00:00.000Z' }])
    expect(model.toggleTodo(done, id).log).toEqual([])
  })

  it('keeps history when completed tasks are cleared', () => {
    let data = sample()
    data = model.toggleTodo(data, data.todos[0]._id)
    data = model.clearCompleted(data)
    expect(data.todos).toHaveLength(1)
    expect(data.log).toHaveLength(1)
  })

  it('clears only the list in view', () => {
    let data = sample()
    for (const todo of data.todos) data = model.toggleTodo(data, todo._id)
    expect(model.clearCompleted(data, WORK).todos.map((t) => t.task)).toEqual(['Buy milk'])
    expect(model.clearCompleted(data, model.INBOX).todos.map((t) => t.task)).toEqual(['Write report'])
  })

  it('moves history along with a task that changes list', () => {
    let data = sample()
    const id = data.todos[1]._id
    data = model.editTodo(model.toggleTodo(data, id), id, { listId: null })
    expect(data.log[0].listId).toBeNull()
  })
})

describe('lists', () => {
  it('rejects blank and taken names', () => {
    const { lists } = sample()
    expect(model.validateListName(lists, ' ')).toMatch(/name/)
    expect(model.validateListName(lists, 'work')).toMatch(/already/)
    expect(model.validateListName(lists, 'Inbox')).toMatch(/already/)
    expect(model.validateListName(lists, 'Work', WORK)).toBe('')
  })

  it('moves tasks to the Inbox when a list is deleted', () => {
    const data = model.deleteList(sample(), WORK)
    expect(data.lists).toEqual([])
    expect(data.todos.every((todo) => todo.listId === null)).toBe(true)
  })
})
