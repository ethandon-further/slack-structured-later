import { useEffect, useState } from 'react'
import { apiUrl } from '../lib/api'
import type { Tab, Group, Message } from '../types'

type State = {
  tabs: Tab[]
  groups: Group[]
  messages: Message[]
  activeTabId: string | null
  loading: boolean
  error: boolean
}

// Next order for an item landing in a container: a group, or — when groupId is
// null — the tab root, whose scale is shared with groups. Mirrors the server's
// maxOrder (server/src/lib/order.js); keep the two in sync.
function nextOrder(messages: Message[], groups: Group[], tabId: string | null, groupId: string | null, excludeId?: string) {
  let max = -1
  if (groupId !== null) {
    for (const m of messages) {
      if (m.id !== excludeId && m.groupId === groupId) max = Math.max(max, m.order ?? 0)
    }
  } else {
    for (const m of messages) {
      if (m.id !== excludeId && (m.tabId ?? null) === tabId && (m.groupId ?? null) === null) {
        max = Math.max(max, m.order ?? 0)
      }
    }
    for (const g of groups) {
      if (g.tabId === tabId) max = Math.max(max, g.order ?? 0)
    }
  }
  return max + 1
}

export function useLaterData() {
  const [state, setState] = useState<State>({
    tabs: [],
    groups: [],
    messages: [],
    activeTabId: null,
    loading: true,
    error: false,
  })

  function loadAll() {
    return Promise.all([
      fetch(apiUrl('/api/tabs')).then(r => r.json()),
      fetch(apiUrl('/api/groups')).then(r => r.json()),
      fetch(apiUrl('/api/messages')).then(r => r.json()),
    ])
      .then(([tabs, groups, messages]: [Tab[], Group[], Message[]]) => {
        const defaultTab = tabs.find(t => t.isDefault) ?? tabs[0]
        setState({
          tabs,
          groups,
          messages,
          activeTabId: defaultTab?.id ?? null,
          loading: false,
          error: false,
        })
      })
      .catch(() => {
        setState(s => ({ ...s, loading: false, error: true }))
      })
  }

  useEffect(() => {
    loadAll()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Revert every session mutation: tell the server to reload the original seed,
  // then refetch the now-pristine state.
  async function reseed() {
    setState(s => ({ ...s, loading: true }))
    await fetch(apiUrl('/api/reseed'), { method: 'POST' })
    await loadAll()
  }

  function setActiveTabId(activeTabId: string) {
    setState(s => ({ ...s, activeTabId }))
  }

  async function createTab(label: string) {
    const res = await fetch(apiUrl('/api/tabs'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label }),
    })
    const newTab: Tab = await res.json()
    setState(s => ({ ...s, tabs: [...s.tabs, newTab], activeTabId: newTab.id }))
  }

  async function renameTab(id: string, label: string) {
    await fetch(apiUrl(`/api/tabs/${id}`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label }),
    })
    setState(s => ({
      ...s,
      tabs: s.tabs.map(t => (t.id === id ? { ...t, label } : t)),
    }))
  }

  async function deleteTab(id: string) {
    await fetch(apiUrl(`/api/tabs/${id}`), { method: 'DELETE' })
    setState(s => {
      const defaultTab = s.tabs.find(t => t.isDefault) ?? s.tabs[0]
      const nextActiveId = s.activeTabId === id ? (defaultTab?.id ?? null) : s.activeTabId
      return {
        ...s,
        tabs: s.tabs.filter(t => t.id !== id),
        // The server cascades these moves; mirror them locally.
        groups: s.groups.filter(g => g.tabId !== id),
        activeTabId: nextActiveId,
        messages: s.messages.map(m =>
          m.tabId === id ? { ...m, tabId: defaultTab?.id ?? null, groupId: null } : m
        ),
      }
    })
  }

  async function createGroup(tabId: string, label: string) {
    const res = await fetch(apiUrl('/api/groups'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tabId, label }),
    })
    const newGroup: Group = await res.json()
    setState(s => ({ ...s, groups: [...s.groups, newGroup] }))
    return newGroup
  }

  async function renameGroup(id: string, label: string) {
    await fetch(apiUrl(`/api/groups/${id}`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label }),
    })
    setState(s => ({
      ...s,
      groups: s.groups.map(g => (g.id === id ? { ...g, label } : g)),
    }))
  }

  async function deleteGroup(id: string) {
    setState(s => {
      const tabId = s.groups.find(g => g.id === id)?.tabId ?? null
      // Members fall back to the tab root, appended after the current items —
      // matching the server, so the optimistic order doesn't drift.
      let order = nextOrder(s.messages, s.groups, tabId, null)
      return {
        ...s,
        groups: s.groups.filter(g => g.id !== id),
        messages: s.messages.map(m => (m.groupId === id ? { ...m, groupId: null, order: order++ } : m)),
      }
    })
    await fetch(apiUrl(`/api/groups/${id}`), { method: 'DELETE' })
  }

  async function moveGroupToTab(groupId: string, tabId: string) {
    setState(s => {
      const order = nextOrder(s.messages, s.groups, tabId, null)
      return {
        ...s,
        groups: s.groups.map(g => (g.id === groupId ? { ...g, tabId, order } : g)),
        messages: s.messages.map(m => (m.groupId === groupId ? { ...m, tabId } : m)),
      }
    })
    await fetch(apiUrl(`/api/groups/${groupId}`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tabId }),
    })
  }

  async function removeMessage(messageId: string) {
    setState(s => ({
      ...s,
      messages: s.messages.map(m => (m.id === messageId ? { ...m, tabId: null, groupId: null } : m)),
    }))
    await fetch(apiUrl(`/api/messages/${messageId}`), { method: 'DELETE' })
  }

  async function moveMessage(messageId: string, tabId: string) {
    setState(s => {
      const order = nextOrder(s.messages, s.groups, tabId, null, messageId)
      return {
        ...s,
        messages: s.messages.map(m =>
          m.id === messageId ? { ...m, tabId, groupId: null, order } : m
        ),
      }
    })
    await fetch(apiUrl(`/api/messages/${messageId}`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tabId }),
    })
  }

  // Move a message into a group (groupId) or out to the tab root (null).
  async function moveToGroup(messageId: string, groupId: string | null) {
    setState(s => {
      const message = s.messages.find(m => m.id === messageId)
      const tabId = message?.tabId ?? null
      const order = nextOrder(s.messages, s.groups, tabId, groupId, messageId)
      return {
        ...s,
        messages: s.messages.map(m => (m.id === messageId ? { ...m, groupId, order } : m)),
      }
    })
    await fetch(apiUrl(`/api/messages/${messageId}`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ groupId }),
    })
  }

  // Reassign order across a mixed sequence of root items, or within one group.
  async function reorder(items: { kind: 'message' | 'group'; id: string }[]) {
    const orderById = new Map(items.map((item, index) => [item.id, index]))
    setState(s => ({
      ...s,
      messages: s.messages.map(m => (orderById.has(m.id) ? { ...m, order: orderById.get(m.id)! } : m)),
      groups: s.groups.map(g => (orderById.has(g.id) ? { ...g, order: orderById.get(g.id)! } : g)),
    }))
    await fetch(apiUrl('/api/messages/reorder'), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items }),
    })
  }

  return {
    ...state,
    setActiveTabId,
    createTab,
    renameTab,
    deleteTab,
    createGroup,
    renameGroup,
    deleteGroup,
    moveGroupToTab,
    moveMessage,
    moveToGroup,
    reorder,
    removeMessage,
    reseed,
  }
}
