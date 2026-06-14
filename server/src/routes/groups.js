import { Router } from 'express'
import { slugify } from '../lib/slugify.js'
import { maxOrder } from '../lib/order.js'

export default function groupsRouter(data) {
  const router = Router()

  router.get('/', (req, res) => {
    const { tabId } = req.query
    let groups = data.groups
    if (tabId !== undefined) groups = groups.filter(g => g.tabId === tabId)
    res.json([...groups].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)))
  })

  router.post('/', (req, res) => {
    const { tabId, label } = req.body
    if (!label || !label.trim()) return res.status(400).json({ error: 'label is required' })
    if (!data.tabs.some(t => t.id === tabId)) return res.status(400).json({ error: 'Tab not found' })

    const base = slugify(label.trim()) || 'group'
    let id = base
    let suffix = 2
    while (data.groups.some(g => g.id === id)) id = `${base}-${suffix++}`

    const group = { id, tabId, label: label.trim(), order: maxOrder(data, tabId) + 1 }
    data.groups.push(group)
    res.status(201).json(group)
  })

  router.patch('/:id', (req, res) => {
    const group = data.groups.find(g => g.id === req.params.id)
    if (!group) return res.status(404).json({ error: 'Group not found' })

    const { label, tabId } = req.body
    if (label !== undefined) {
      if (!label.trim()) return res.status(400).json({ error: 'label is required' })
      group.label = label.trim()
    }
    if (tabId !== undefined && tabId !== group.tabId) {
      if (!data.tabs.some(t => t.id === tabId)) return res.status(400).json({ error: 'Tab not found' })
      // Move the group and carry its members to the destination tab.
      data.messages.forEach(m => {
        if (m.groupId === group.id) m.tabId = tabId
      })
      group.order = maxOrder(data, tabId, null, { excludeGroupId: group.id }) + 1
      group.tabId = tabId
    }
    res.json(group)
  })

  router.delete('/:id', (req, res) => {
    const group = data.groups.find(g => g.id === req.params.id)
    if (!group) return res.status(404).json({ error: 'Group not found' })

    // Ungroup members back into the tab root, appended after the current items.
    let order = maxOrder(data, group.tabId, null, { excludeGroupId: group.id })
    data.messages.forEach(m => {
      if (m.groupId === group.id) {
        m.groupId = null
        m.order = ++order
      }
    })
    data.groups = data.groups.filter(g => g.id !== group.id)
    res.sendStatus(204)
  })

  return router
}
