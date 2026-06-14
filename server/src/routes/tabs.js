import { Router } from 'express'

function slugify(label) {
  return label.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
}

export default function tabsRouter(data) {
  const router = Router()

  router.get('/', (_req, res) => {
    res.json(data.tabs)
  })

  router.post('/', (req, res) => {
    const { label } = req.body
    if (!label || !label.trim()) {
      return res.status(400).json({ error: 'label is required' })
    }

    let id = slugify(label.trim())
    let suffix = 2
    while (data.tabs.some(t => t.id === id)) {
      id = `${slugify(label.trim())}-${suffix++}`
    }

    const tab = { id, label: label.trim(), isDefault: false }
    data.tabs.push(tab)
    res.status(201).json(tab)
  })

  router.patch('/:id', (req, res) => {
    const tab = data.tabs.find(t => t.id === req.params.id)
    if (!tab) return res.status(404).json({ error: 'Tab not found' })

    const { label } = req.body
    if (!label || !label.trim()) {
      return res.status(400).json({ error: 'label is required' })
    }

    tab.label = label.trim()
    res.json(tab)
  })

  router.delete('/:id', (req, res) => {
    const tab = data.tabs.find(t => t.id === req.params.id)
    if (!tab) return res.status(404).json({ error: 'Tab not found' })
    if (tab.isDefault) return res.status(400).json({ error: 'Cannot delete the default tab' })

    const defaultTab = data.tabs.find(t => t.isDefault)
    data.messages.forEach(m => {
      // Reassign to the default tab; drop any group membership, since the
      // tab's groups go away with it.
      if (m.tabId === tab.id) {
        m.tabId = defaultTab.id
        m.groupId = null
      }
    })

    data.groups = (data.groups ?? []).filter(g => g.tabId !== tab.id)
    data.tabs = data.tabs.filter(t => t.id !== tab.id)
    res.sendStatus(204)
  })

  return router
}
