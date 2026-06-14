import { Router } from 'express'

// Highest order within a message's container: its group, or — for top-level
// messages — the tab root, which it shares with groups.
function containerMaxOrder(data, tabId, groupId, excludeId) {
  let max = -1
  if (groupId !== null) {
    for (const m of data.messages) {
      if (m.id !== excludeId && m.groupId === groupId) max = Math.max(max, m.order ?? 0)
    }
    return max
  }
  for (const m of data.messages) {
    if (m.id !== excludeId && (m.tabId ?? null) === tabId && (m.groupId ?? null) === null) {
      max = Math.max(max, m.order ?? 0)
    }
  }
  for (const g of data.groups) {
    if (g.tabId === tabId) max = Math.max(max, g.order ?? 0)
  }
  return max
}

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

  // Reassign display order for a mixed set of root items (messages and groups),
  // in the supplied sequence. Also used for reordering within a single group.
  router.patch('/reorder', (req, res) => {
    const { items } = req.body
    if (!Array.isArray(items)) {
      return res.status(400).json({ error: 'items must be an array' })
    }
    items.forEach((item, index) => {
      if (item.kind === 'group') {
        const group = data.groups.find(g => g.id === item.id)
        if (group) group.order = index
      } else {
        const message = data.messages.find(m => m.id === item.id)
        if (message) message.order = index
      }
    })
    res.sendStatus(204)
  })

  router.patch('/:id', (req, res) => {
    const message = data.messages.find(m => m.id === req.params.id)
    if (!message) return res.status(404).json({ error: 'Message not found' })

    const { tabId, groupId } = req.body
    const tabChanged = tabId !== undefined && tabId !== (message.tabId ?? null)

    if (tabId !== undefined && tabId !== null && !data.tabs.some(t => t.id === tabId)) {
      return res.status(400).json({ error: 'Tab not found' })
    }

    const newTabId = tabId !== undefined ? tabId : (message.tabId ?? null)
    // Groups are tab-scoped: changing tabs without naming a group clears membership.
    let newGroupId = groupId !== undefined ? groupId
      : tabChanged ? null
      : (message.groupId ?? null)

    if (newGroupId !== null) {
      const group = data.groups.find(g => g.id === newGroupId)
      if (!group) return res.status(400).json({ error: 'Group not found' })
      if (group.tabId !== newTabId) {
        return res.status(400).json({ error: 'Group is not in the target tab' })
      }
    }

    if (tabId !== undefined || groupId !== undefined) {
      message.tabId = newTabId
      message.groupId = newGroupId
      // Land the moved message at the bottom of its destination container.
      message.order = containerMaxOrder(data, newTabId, newGroupId, message.id) + 1
    }

    res.json(message)
  })

  router.delete('/:id', (req, res) => {
    const message = data.messages.find(m => m.id === req.params.id)
    if (!message) return res.status(404).json({ error: 'Message not found' })

    message.tabId = null
    message.groupId = null
    res.sendStatus(204)
  })

  return router
}
