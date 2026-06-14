import { Router } from 'express'

export default function messagesRouter(data) {
  const router = Router()
  router.get('/', (req, res) => {
    const { tabId } = req.query
    let messages = data.messages

    if (tabId !== undefined) {
      messages = messages.filter(m => (m.tabId ?? null) === (tabId === 'null' ? null : tabId))
    }

    // Sort by display order within the (already tab-scoped) result set.
    messages = [...messages].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

    res.json(messages)
  })

  // Reassign display order for a set of messages, in the supplied sequence.
  router.patch('/reorder', (req, res) => {
    const { orderedIds } = req.body
    if (!Array.isArray(orderedIds)) {
      return res.status(400).json({ error: 'orderedIds must be an array' })
    }
    orderedIds.forEach((id, index) => {
      const message = data.messages.find(m => m.id === id)
      if (message) message.order = index
    })
    res.sendStatus(204)
  })

  router.patch('/:id', (req, res) => {
    const message = data.messages.find(m => m.id === req.params.id)
    if (!message) return res.status(404).json({ error: 'Message not found' })

    const { tabId } = req.body
    if (tabId !== undefined) {
      if (tabId !== null && !data.tabs.some(t => t.id === tabId)) {
        return res.status(400).json({ error: 'Tab not found' })
      }
      message.tabId = tabId
      // Land the moved message at the bottom of its destination tab.
      const maxOrder = data.messages
        .filter(m => m.id !== message.id && (m.tabId ?? null) === (tabId ?? null))
        .reduce((max, m) => Math.max(max, m.order ?? 0), -1)
      message.order = maxOrder + 1
    }

    res.json(message)
  })

  router.delete('/:id', (req, res) => {
    const message = data.messages.find(m => m.id === req.params.id)
    if (!message) return res.status(404).json({ error: 'Message not found' })

    message.tabId = null
    res.sendStatus(204)
  })

  return router
}
