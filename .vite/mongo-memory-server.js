import { afterAll, beforeAll } from 'vitest'
import { MongoMemoryServer } from 'mongodb-memory-server'

let mongoServer

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create()
  process.env.MONGO_URI = mongoServer.getUri()
}, 60_000)

afterAll(async () => {
  await mongoServer?.stop()
})
