const { expressjwt } = require('express-jwt')

// Reads "Authorization: Bearer <token>" and puts the decoded token on req.payload.
const createAuth = (secret) =>
  expressjwt({
    secret,
    algorithms: ['HS256'],
    requestProperty: 'payload'
  })

module.exports = { createAuth }
