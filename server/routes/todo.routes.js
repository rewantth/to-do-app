const express = require('express')
const User = require('../models/User.model')
const { parseSave } = require('../validation')
const handle = require('./handle')

const router = express.Router()
const notFound = { message: 'User not found' }
const userData = ({ todos, lists, completionLog }) => ({ todos, lists, completionLog })

// The user always comes from the token, never from the URL or body.
router.get('/todos', handle(async (req, res) => {
  const user = await User.findById(req.payload._id)
  if (!user) return res.status(404).json(notFound)
  res.json(userData(user))
}))

// Replaces the stored data with what the client sends.
router.put('/save-todos', handle(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.payload._id, parseSave(req.body), {
    returnDocument: 'after',
    runValidators: true
  })
  if (!user) return res.status(404).json(notFound)
  res.json(userData(user))
}))

module.exports = router
