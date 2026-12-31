import { createServer } from 'node:http'
import { createContactHandler } from './contact.js'

const server = createServer(
  { requestTimeout: 15000, headersTimeout: 10000 },
  createContactHandler(process.env)
)
server.listen(Number(process.env.PORT || 8787), '127.0.0.1')
