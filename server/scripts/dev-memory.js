// Runs the API against a temporary in-memory MongoDB, for development without a
// database server. All data is lost when the process stops.
const { MongoMemoryServer } = require('mongodb-memory-server')

async function main() {
  const mongo = await MongoMemoryServer.create()
  process.env.MONGO_URI = mongo.getUri()
  process.env.TOKEN_SECRET ||= 'local-development-only'
  process.env.ORIGIN ||= 'http://localhost:3000'
  require('../index.js')
}

main()
