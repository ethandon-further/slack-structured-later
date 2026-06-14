import { Router } from 'express'

export default function messagesRouter(data) {
  const router = Router()
  router.get('/', (req, res) => {
    const { tabId, q } = req.query
    let messages = data.messages

    if (tabId !== undefined) {
      messages = messages.filter(m => (m.tabId ?? null) === (tabId === 'null' ? null : tabId))
    }

    if (q) {
      const term = q.toLowerCase()
      messages = messages.filter(m =>
        m.sender.toLowerCase().includes(term) ||
        m.channel.toLowerCase().includes(term) ||
        m.preview.toLowerCase().includes(term)
      )
    }

    res.json(messages)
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
