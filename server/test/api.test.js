const { test, before, after, beforeEach } = require('node:test')
const assert = require('node:assert/strict')
const mongoose = require('mongoose')
const jwt = require('jsonwebtoken')
const request = require('supertest')
const { MongoMemoryServer } = require('mongodb-memory-server')
const createApp = require('../app')
const User = require('../models/User.model')

const tokenSecret = 'test-secret'
const app = createApp({ tokenSecret })
let mongo

before(async () => {
  mongo = await MongoMemoryServer.create()
  await mongoose.connect(mongo.getUri())
  await User.init()
})

after(async () => {
  await mongoose.disconnect()
  await mongo.stop()
})

beforeEach(() => User.deleteMany({}))

const person = (email = 'ada@example.com') => ({
  firstname: 'Ada',
  lastname: 'Lovelace',
  email,
  password: 'Sample-Pass-1!'
})

const id = (n) => n.toString(16).padStart(24, '0')

async function signIn(email) {
  await request(app).post('/auth/signup').send(person(email)).expect(201)
  const { body } = await request(app)
    .post('/auth/login')
    .send({ email, password: person().password })
    .expect(200)
  return { Authorization: `Bearer ${body.authToken}` }
}

test('signs up, logs in and verifies the token', async () => {
  const auth = await signIn('ada@example.com')
  const { body } = await request(app).get('/auth/verify').set(auth).expect(200)
  assert.equal(body.email, 'ada@example.com')
  assert.equal(body.password, undefined)
})

test('stores a password hash, not the password', async () => {
  await signIn('ada@example.com')
  const user = await User.findOne({})
  assert.notEqual(user.password, person().password)
  assert.match(user.password, /^\$2b\$12\$/)
})

test('rejects a duplicate email', async () => {
  await signIn('ada@example.com')
  await request(app).post('/auth/signup').send(person()).expect(409)
})

test('answers bad signup input with 400 instead of hanging', async () => {
  for (const body of [{}, { ...person(), password: undefined }, { ...person(), password: 'short' }]) {
    await request(app).post('/auth/signup').send(body).expect(400)
  }
})

test('gives the same answer for a wrong password and an unknown email', async () => {
  await signIn('ada@example.com')
  const wrong = await request(app)
    .post('/auth/login')
    .send({ email: 'ada@example.com', password: 'nope' })
    .expect(401)
  const unknown = await request(app)
    .post('/auth/login')
    .send({ email: 'nobody@example.com', password: 'nope' })
    .expect(401)
  assert.deepEqual(wrong.body, unknown.body)
})

test('rejects query operators in place of an email', async () => {
  await signIn('ada@example.com')
  await request(app)
    .post('/auth/login')
    .send({ email: { $ne: null }, password: person().password })
    .expect(400)
})

test('answers 401 without a valid token', async () => {
  await request(app).get('/api/todos').expect(401)
  await request(app).get('/api/todos').set('Authorization', 'Bearer nonsense').expect(401)
  const expired = jwt.sign({ _id: id(1), exp: 1 }, tokenSecret)
  await request(app).put('/api/save-todos').set('Authorization', `Bearer ${expired}`).expect(401)
})

test('saves and returns lists, tasks and history', async () => {
  const auth = await signIn('ada@example.com')
  const data = {
    lists: [{ _id: id(1), name: 'Work' }],
    todos: [{ _id: id(2), task: '  Write report  ', isCompleted: true, listId: id(1) }],
    completionLog: [{ todoId: id(2), listId: id(1), completedAt: '2026-01-02T03:04:05.000Z' }]
  }

  const saved = await request(app).put('/api/save-todos').set(auth).send(data).expect(200)
  const loaded = await request(app).get('/api/todos').set(auth).expect(200)

  assert.deepEqual(saved.body, loaded.body)
  assert.deepEqual(loaded.body, {
    ...data,
    todos: [{ ...data.todos[0], task: 'Write report' }]
  })
})

test('keeps lists and history when only tasks are sent', async () => {
  const auth = await signIn('ada@example.com')
  await request(app)
    .put('/api/save-todos')
    .set(auth)
    .send({ todos: [], lists: [{ _id: id(1), name: 'Work' }] })
    .expect(200)
  const { body } = await request(app)
    .put('/api/save-todos')
    .set(auth)
    .send({ todos: [{ task: 'Only tasks' }] })
    .expect(200)
  assert.equal(body.lists.length, 1)
  assert.equal(body.todos.length, 1)
})

test('rejects invalid data without touching what is stored', async () => {
  const auth = await signIn('ada@example.com')
  await request(app).put('/api/save-todos').set(auth).send({ todos: [{ task: 'Keep me' }] }).expect(200)

  for (const body of [
    {},
    { todos: 'x' },
    { todos: [{ task: '   ' }] },
    { todos: [], lists: [{ _id: id(1), name: '' }] },
    { todos: [], completionLog: [{ todoId: id(1), completedAt: 'never' }] }
  ]) {
    await request(app).put('/api/save-todos').set(auth).send(body).expect(400)
  }

  const { body } = await request(app).get('/api/todos').set(auth).expect(200)
  assert.equal(body.todos[0].task, 'Keep me')
})

test('never shows one user the tasks of another', async () => {
  const ada = await signIn('ada@example.com')
  const eve = await signIn('eve@example.com')
  await request(app).put('/api/save-todos').set(ada).send({ todos: [{ task: 'Private' }] }).expect(200)

  const adaId = (await User.findOne({ email: 'ada@example.com' }))._id
  await request(app).get(`/api/${adaId}/todos`).set(eve).expect(404)
  const { body } = await request(app).get('/api/todos').set(eve).expect(200)
  assert.deepEqual(body.todos, [])
})

test('allows cross-origin requests only from the configured client', async () => {
  const withOrigin = createApp({ tokenSecret, origin: 'http://client.test' })
  const allowed = await request(withOrigin).get('/api')
  assert.equal(allowed.headers['access-control-allow-origin'], 'http://client.test')
  const unset = await request(app).get('/api')
  assert.equal(unset.headers['access-control-allow-origin'], undefined)
})

test('answers 400 to malformed JSON', async () => {
  await request(app)
    .post('/auth/login')
    .set('Content-Type', 'application/json')
    .send('{oops')
    .expect(400)
})
