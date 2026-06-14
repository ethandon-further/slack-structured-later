import express from 'express'
import cors from 'cors'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import tabsRouter from './routes/tabs.js'
import messagesRouter from './routes/messages.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const data = JSON.parse(readFileSync(join(__dirname, '../../data/seed.json'), 'utf8'))

// Assign an initial per-tab display order based on seed array order, so
// ordering survives reorder operations and reloads (until the demo restarts).
const orderCounters = {}
for (const message of data.messages) {
  const key = message.tabId ?? 'null'
  orderCounters[key] = (orderCounters[key] ?? 0)
  message.order = orderCounters[key]++
}

const app = express()
const PORT = process.env.PORT || 3001
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173'

app.use(cors({ origin: CLIENT_URL }))
app.use(express.json())

app.use('/api/tabs', tabsRouter(data))
app.use('/api/messages', messagesRouter(data))

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
