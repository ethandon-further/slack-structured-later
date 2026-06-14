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

  return router
}
