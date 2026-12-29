require('dotenv').config()
const createApp = require('./app')
const connect = require('./db')

const { MONGO_URI, TOKEN_SECRET, ORIGIN, PORT = 5000 } = process.env

async function main() {
  const missing = Object.entries({ MONGO_URI, TOKEN_SECRET })
    .filter(([, value]) => !value)
    .map(([name]) => name)
  if (missing.length) {
    throw new Error(`Missing environment variables: ${missing.join(', ')}. See .env.example.`)
  }

  await connect(MONGO_URI)
  createApp({ tokenSecret: TOKEN_SECRET, origin: ORIGIN }).listen(PORT, '0.0.0.0', () => {
    console.log(`Server is listening on port ${PORT}`)
  })
}

main().catch((error) => {
  console.error(error.message)
  process.exit(1)
})
