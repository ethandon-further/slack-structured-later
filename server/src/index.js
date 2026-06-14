import express from 'express'
import cors from 'cors'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import tabsRouter from './routes/tabs.js'
import messagesRouter from './routes/messages.js'
import groupsRouter from './routes/groups.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const SEED_PATH = join(__dirname, '../../data/seed.json')

// Read the seed file fresh and assign each item an initial display order,
// scoped to its container — the tab root, or a group. Top-level messages and
// groups share the root scale so they interleave. Explicit `order` values from
// the seed are respected; items missing one are appended after the highest
// explicit order in their container, so the two can never collide.
function loadSeed() {
  const seed = JSON.parse(readFileSync(SEED_PATH, 'utf8'))
  seed.groups = seed.groups ?? []

  const messageContainer = m => `${m.tabId ?? 'null'}:${m.groupId ?? 'root'}`
  const groupContainer = g => `${g.tabId}:root`

  // Pass 1: seed each container's counter past any explicit order.
  const orderCounters = {}
  const seedCounter = (key, order) => {
    if (order !== undefined) orderCounters[key] = Math.max(orderCounters[key] ?? 0, order + 1)
  }
  for (const message of seed.messages) seedCounter(messageContainer(message), message.order)
  for (const group of seed.groups) seedCounter(groupContainer(group), group.order)

  // Pass 2: append the items that lack an explicit order.
  const nextOrder = key => {
    orderCounters[key] = orderCounters[key] ?? 0
    return orderCounters[key]++
  }
  for (const message of seed.messages) {
    if (message.order === undefined) message.order = nextOrder(messageContainer(message))
  }
  for (const group of seed.groups) {
    if (group.order === undefined) group.order = nextOrder(groupContainer(group))
  }

  return seed
}

// The in-memory state. Routers hold a reference to this object and read its
// properties per request, so reseeding mutates these properties in place
// rather than replacing the object.
const data = loadSeed()

const app = express()
const PORT = process.env.PORT || 3001
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173'

app.use(cors({ origin: CLIENT_URL }))
app.use(express.json())

// Revert all session mutations by reloading the original seed from disk.
app.post('/api/reseed', (_req, res) => {
  const fresh = loadSeed()
  data.tabs = fresh.tabs
  data.groups = fresh.groups
  data.messages = fresh.messages
  res.sendStatus(204)
})

app.use('/api/tabs', tabsRouter(data))
app.use('/api/groups', groupsRouter(data))
app.use('/api/messages', messagesRouter(data))

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
