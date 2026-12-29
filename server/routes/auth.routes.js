const express = require('express')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const User = require('../models/User.model')
const { parseSignup } = require('../validation')
const handle = require('./handle')

const SALT_ROUNDS = 12
const taken = { message: 'User with that email already exists' }
const wrongLogin = { message: 'Wrong email or password' }

module.exports = ({ tokenSecret, isAuthenticated }) => {
  const router = express.Router()

  router.post('/signup', handle(async (req, res) => {
    const { firstname, lastname, email, password } = parseSignup(req.body)

    if (await User.exists({ email })) return res.status(409).json(taken)

    try {
      await User.create({
        firstname,
        lastname,
        email,
        password: await bcrypt.hash(password, SALT_ROUNDS)
      })
    } catch (error) {
      // Two signups for one email can both pass the check above.
      if (error.code === 11000) return res.status(409).json(taken)
      throw error
    }

    res.status(201).json({
      message: 'User successfully created',
      user: { firstname, lastname, email }
    })
  }))

  router.post('/login', handle(async (req, res) => {
    const { email, password } = req.body ?? {}
    // Objects here would be read by MongoDB as query operators.
    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Email and password are required' })
    }

    const user = await User.findOne({ email: email.trim() })
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json(wrongLogin)
    }

    const payload = {
      _id: user._id,
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.email
    }
    const authToken = jwt.sign(payload, tokenSecret, { algorithm: 'HS256', expiresIn: '8h' })
    res.json({ authToken })
  }))

  // Used by the client to check a stored token.
  router.get('/verify', isAuthenticated, (req, res) => res.json(req.payload))

  return router
}
