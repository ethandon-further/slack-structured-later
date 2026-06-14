import express from 'express'
import cors from 'cors'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import tabsRouter from './routes/tabs.js'
import messagesRouter from './routes/messages.js'
import groupsRouter from './routes/groups.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const data = JSON.parse(readFileSync(join(__dirname, '../../data/seed.json'), 'utf8'))
data.groups = data.groups ?? []

// Assign an initial display order, scoped to each item's container — the tab
// root, or a group. Top-level messages and groups share the root scale so they
// interleave. Explicit `order` values from the seed are respected; only items
// missing one are appended in seed array order. Survives reorders until restart.
const orderCounters = {}
const nextOrder = key => {
  orderCounters[key] = orderCounters[key] ?? 0
  return orderCounters[key]++
}
for (const message of data.messages) {
  const container = `${message.tabId ?? 'null'}:${message.groupId ?? 'root'}`
  if (message.order === undefined) message.order = nextOrder(container)
}
for (const group of data.groups) {
  if (group.order === undefined) group.order = nextOrder(`${group.tabId}:root`)
}

const app = express()
const PORT = process.env.PORT || 3001
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173'

app.use(cors({ origin: CLIENT_URL }))
app.use(express.json())

app.use('/api/tabs', tabsRouter(data))
app.use('/api/groups', groupsRouter(data))
app.use('/api/messages', messagesRouter(data))

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
