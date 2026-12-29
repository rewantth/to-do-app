const express = require('express')
const cors = require('cors')
const { createAuth } = require('./middlewares/jwt.middlewares')
const createAuthRoutes = require('./routes/auth.routes')
const todoRoutes = require('./routes/todo.routes')

function createApp({ tokenSecret, origin }) {
  const app = express()
  const isAuthenticated = createAuth(tokenSecret)

  app.use(cors({ origin }))
  app.use(express.json({ limit: '1mb' }))

  app.get('/api', (req, res) => res.json({ status: 'ok' }))
  app.use('/auth', createAuthRoutes({ tokenSecret, isAuthenticated }))
  app.use('/api', isAuthenticated, todoRoutes)

  app.use((req, res) => {
    res.status(404).json({ message: 'This route does not exist' })
  })

  // Express 4 finds error handlers by their four arguments.
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err)
    if (err.name === 'UnauthorizedError') {
      return res.status(401).json({ message: 'Please log in again.' })
    }
    // Errors raised by the body parser carry their own 4xx status.
    if (err.status >= 400 && err.status < 500) {
      return res.status(err.status).json({ message: 'Invalid request' })
    }
    console.error('ERROR', req.method, req.path, err)
    res.status(500).json({ message: 'Internal server error' })
  })

  return app
}

module.exports = createApp
