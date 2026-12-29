const { InvalidInput } = require('../validation')

// Express 4 does not catch rejected promises, which left requests hanging.
module.exports = (handler) => async (req, res, next) => {
  try {
    await handler(req, res)
  } catch (error) {
    if (error instanceof InvalidInput) {
      return res.status(400).json({ message: error.message })
    }
    next(error)
  }
}
